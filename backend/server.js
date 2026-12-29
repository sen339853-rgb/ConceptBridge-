
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import quizRoutes from "./routes/quiz.js";
dotenv.config();
console.log("JWT SECRET AVAILABLE:", Boolean(process.env.JWT_SECRET));
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((error) => console.error("MongoDB Connection Error:", error.message));

const app = express();

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log("REQUEST RECEIVED:", req.method, req.url);
  next();
});
app.use("/api/auth", authRoutes);
app.use("/api/quiz", quizRoutes);
app.post("/api/auth/register", (req, res) => {
  res.json({ message: "DIRECT REGISTER ROUTE WORKS" });
});
console.log(
  "REGISTER ROUTE:",
  authRoutes.stack?.map((layer) => layer.route?.path)
);
console.log("AUTH ROUTER MOUNTED");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
app.get("/test-check", (req, res) => {
  res.send("CORRECT CONCEPT BRIDGE SERVER");
});
app.get("/", (req, res) => {
  res.send("Concept Bridge Backend is running!");
});

// AI explanation endpoint
app.post("/api/explain", async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return res.status(400).json({
        error: "Please provide a topic.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Explain "${topic}" in simple language for a college student. Include a definition, key points and one practical example.`,
    });

    res.json({
      success: true,
      topic,
      explanation: response.text,
    });

  } catch (error) {
    console.error("Gemini Error:", error.message);

    res.status(500).json({
      error: "Unable to generate explanation. Please try again.",
    });
  }
});

// AI Knowledge Map endpoint
app.post("/api/knowledge-map", async (req, res) => {
  try {
    const { subject } = req.body;

    if (!subject || typeof subject !== "string" || !subject.trim()) {
      return res.status(400).json({
        error: "Please provide a subject.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
Create a learning roadmap for the college subject "${subject}".

Return ONLY valid JSON in this exact structure:
{
  "topics": [
    {
      "id": "1",
      "title": "Topic name",
      "description": "Short description",
      "level": 1,
      "prerequisites": []
    }
  ]
}

Requirements:
- Generate 8 to 12 topics.
- Include foundational topics first.
- Arrange topics in a logical learning order.
- Use unique IDs as strings.
- Prerequisites must contain IDs of earlier topics.
- Keep descriptions simple.
- Return JSON only, without markdown.
      `,
    });

    const rawText = response.text.trim();
    const cleanedText = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");

    const mapData = JSON.parse(cleanedText);

    if (!Array.isArray(mapData.topics)) {
      throw new Error("Invalid Knowledge Map format.");
    }

    res.json({
      success: true,
      subject,
      topics: mapData.topics,
    });

  } catch (error) {
    console.error("Knowledge Map Error:", error.message);

    res.status(500).json({
      error: "Unable to generate Knowledge Map. Please try again.",
    });
  }
});
console.log("KNOWLEDGE MAP ROUTE LOADED");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Concept Bridge server running on port ${PORT}`);
});
