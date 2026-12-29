

import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    quizHistory: [
      {
        subject: {
          type: String,
          required: true,
        },
        topic: {
          type: String,
          required: true,
        },
        questions: [
          {
            question: String,
            options: [String],
            correctAnswer: String,
            selectedAnswer: String,
          },
        ],
        score: {
          type: Number,
          default: 0,
        },
        totalQuestions: {
          type: Number,
          default: 0,
        },
        attemptedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    activeQuizzes: [
  {
    subject: String,
    topic: String,
    questions: [
      {
        question: String,
        options: [String],
        correctAnswer: String,
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
],

    learningProgress: [
      {
        subject: String,
        topic: String,
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
