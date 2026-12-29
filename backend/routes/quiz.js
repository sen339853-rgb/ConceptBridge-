import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import Student from "../models/student.js";
import authMiddleware from "../middleware/authMiddleware.js";

dotenv.config();
const router = express.Router();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// GENERATE QUIZ
router.post("/generate", authMiddleware, async (req, res) => {
  try {
    const { subject, topic, difficulty = "Medium" } = req.body;

    if (!subject?.trim() || !topic?.trim()) {
      return res.status(400).json({
        error: "Please select a subject and topic.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
Create 5 multiple-choice questions for a college student.

Subject: ${subject}
Topic: ${topic}
Difficulty: ${difficulty}

Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Exact correct option"
    }
  ]
}

Requirements:
- Exactly 5 questions.
- Four options per question.
- One correct answer per question.
- Questions must be educational and accurate.
- Return JSON only, without markdown.
      `,
    });

    const cleanedText = response.text
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");

    const quizData = JSON.parse(cleanedText);

    if (
      !Array.isArray(quizData.questions) ||
      quizData.questions.length !== 5 ||
      quizData.questions.some(
        (q) =>
          typeof q.question !== "string" ||
          !Array.isArray(q.options) ||
          q.options.length !== 4 ||
          !q.options.includes(q.correctAnswer)
      )
    ) {
      throw new Error("Invalid quiz format.");
    }

    const student = await Student.findById(req.studentId);

    if (!student) {
      return res.status(404).json({
        error: "Student account not found.",
      });
    }

    student.activeQuizzes.push({
      subject,
      topic,
      questions: quizData.questions,
    });

    const savedQuiz = student.activeQuizzes[
      student.activeQuizzes.length - 1
    ];

    await student.save();

    res.json({
      success: true,
      quizId: savedQuiz._id,
      subject,
      topic,
      questions: quizData.questions.map(
        ({ question, options }) => ({
          question,
          options,
        })
      ),
    });
  } catch (error) {
    console.error("Quiz generation error:", error.message);

    res.status(500).json({
      error: "Unable to generate quiz. Please try again.",
    });
  }
});
// SUBMIT QUIZ
router.post("/submit", authMiddleware, async (req, res) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !Array.isArray(answers)) {
      return res.status(400).json({
        error: "Invalid quiz submission.",
      });
    }

    const student = await Student.findById(req.studentId);

    if (!student) {
      return res.status(404).json({
        error: "Student account not found.",
      });
    }

    const quiz = student.activeQuizzes.id(quizId);

    if (!quiz) {
      return res.status(404).json({
        error: "Quiz not found or already submitted.",
      });
    }

    if (answers.length !== quiz.questions.length) {
      return res.status(400).json({
        error: "Please answer all questions.",
      });
    }

    let score = 0;

    const savedQuestions = quiz.questions.map((question, index) => {
      const selectedAnswer = answers[index];

      const isCorrect =
        question.options.includes(selectedAnswer) &&
        selectedAnswer === question.correctAnswer;

      if (isCorrect) score++;

      return {
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        selectedAnswer,
      };
    });

    student.quizHistory.push({
      subject: quiz.subject,
      topic: quiz.topic,
      questions: savedQuestions,
      score,
      totalQuestions: quiz.questions.length,
    });

    quiz.deleteOne();

    await student.save();

    res.json({
      success: true,
      score,
      totalQuestions: savedQuestions.length,
      percentage: Math.round(
        (score / savedQuestions.length) * 100
      ),
    });

  } catch (error) {
    console.error("Quiz submission error:", error.message);

    res.status(500).json({
      error: "Unable to submit quiz. Please try again.",
    });
  }
});
// GET QUIZ HISTORY
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const student = await Student.findById(req.studentId);

    if (!student) {
      return res.status(404).json({
        error: "Student account not found.",
      });
    }

    res.json({
      success: true,
      quizHistory: student.quizHistory,
    });

  } catch (error) {
    console.error("Quiz history error:", error.message);

    res.status(500).json({
      error: "Unable to fetch quiz history.",
    });
  }
});

export default router;