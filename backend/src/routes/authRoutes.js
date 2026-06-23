const express = require("express");
const router = express.Router();

const User = require("../models/user");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");


// ==========================
// REGISTER USER
// ==========================
router.post("/register", async (req, res) => {
  try {
    const {
  firstName,
  lastName,
  email,
  password,
  role,
  skills,
} = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);

    const hashedPassword = await bcrypt.hash(
      password,
      salt
    );

    const user = await User.create({
  firstName,
  lastName,
  email,
  password: hashedPassword,
  role,

  skills:
  role === "freelancer"
    ? (skills || "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
    : [],
});

    res.status(201).json({
      success: true,
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
});


// ==========================
// LOGIN USER
// ==========================
router.post("/login", async (req, res) => {
  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    res.status(200).json({
      success: true,
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
});


// ==========================
// GET CURRENT USER PROFILE
// ==========================
router.get("/me", async (req, res) => {
  try {

    const token = req.headers.authorization;

    res.status(200).json({
      success: true,
      message: "Protected route ready",
      token,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
});

module.exports = router;