
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";

dotenv.config();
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

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Concept Bridge server running on port ${PORT}`);
});
