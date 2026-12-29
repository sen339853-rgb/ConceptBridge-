// Create a function that checks whether a student's answer is correct
// by comparing it with the expected answer.



import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Concept Bridge Backend is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Concept Bridge server running on port ${PORT}`);
});
