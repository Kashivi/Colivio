const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const router = express.Router();

// 🔐 Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    const newUser = new User({ name, email, password });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Registration failed", error: err.message });
  }
});

// 🔓 Login
// Admin credentials: admin@colivio.com / admin2025
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  console.log("User login attempt:", { email, password }); // Debug log

  try {
    // Mock user data for testing when database is not connected
    const mockUsers = [
      {
        _id: "1",
        name: "Ananya Sharma",
        email: "ananya@example.com",
        password: "test123",
      },
      {
        _id: "2",
        name: "Admin User",
        email: "adminuser@gmail.com",
        password: "admin123",
      },
      {
        _id: "3",
        name: "System Admin",
        email: "admin@colivio.com",
        password: "admin2025",
      },
    ];

    console.log("Looking for email:", email);
    console.log(
      "Available mock users:",
      mockUsers.map((u) => u.email)
    );

    // Try to find user in database first, fallback to mock data
    let user;
    try {
      user = await User.findOne({ email });
      if (!user) {
        console.log("User not found in database, checking mock data");
        user = mockUsers.find((u) => u.email === email);
      }
    } catch (dbError) {
      console.log("Database error, using mock data");
      user = mockUsers.find((u) => u.email === email);
    }

    console.log("Found user:", user); // Debug log

    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    // For mock data, do simple password comparison
    let isMatch;
    if (user.password && !user.password.startsWith("$2b$")) {
      // Mock data - plain text password
      isMatch = password === user.password;
    } else {
      // Real database - hashed password
      isMatch = await bcrypt.compare(password, user.password);
    }

    console.log("Password match:", isMatch); // Debug log

    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // ✅ Check if this is an admin user
    const isAdmin = user.email === "admin@colivio.com";
    const isExistingUser = user.email === "adminuser@gmail.com";

    return res.json({
      token,
      role: isAdmin ? "admin" : "user",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isExistingUser, // ✅ Send this to frontend
      },
    });
  } catch (error) {
    console.error("Login error:", error); // Debug log
    return res
      .status(500)
      .json({ message: "Login failed", error: error.message });
  }
});

module.exports = router;
