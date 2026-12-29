import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Student from "../models/student.js";

const router = express.Router();router.post
console.log("AUTH ROUTES LOADED");

// STUDENT REGISTRATION
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        error: "Please fill in all fields.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: "Password must be at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingStudent = await Student.findOne({
      email: normalizedEmail,
    });

    if (existingStudent) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const student = await Student.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: student._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({
      error: "Registration failed. Please try again.",
    });
  }
});

// STUDENT LOGIN
router.post("/login", async (req, res) => {
  try {
    console.log("LOGIN ROUTE HIT");
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        error: "Please enter your email and password.",
      });
    }

    const student = await Student.findOne({
      email: email.trim().toLowerCase(),
    });
    console.log("STUDENT LOOKUP COMPLETED");

    if (!student) {
      return res.status(401).json({
        error: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      student.password
    );
    console.log("PASSWORD CHECK COMPLETED");

    if (!isPasswordValid) {
      return res.status(401).json({
        error: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      { id: student._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    console.log("JWT SIGNING STARTED");

    res.json({
      token,
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      error: "Login failed. Please try again.",
    });
  }
});

export default router;