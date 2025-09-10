const express = require("express");
const bcrypt = require("bcryptjs");
const { findOneBy, create } = require("../utils/database");
const { generateToken } = require("../middleware/auth");
const { v4: uuidv4 } = require("uuid");

const router = express.Router();

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Username and password are required",
      });
    }

    // Check if username already exists
    const existingUser = findOneBy("users", "username", username);
    if (existingUser) {
      return res.status(409).json({
        error: "Conflict",
        message: "Username already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: `user-${uuidv4()}`,
      username,
      password: hashedPassword,
      role: "sales_rep",
    };

    const createdUser = create("users", newUser);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = createdUser;

    res.status(201).json({
      message: "User created successfully",
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "An error occurred during registration",
    });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Username and password are required",
      });
    }

    // Find user by username
    const user = findOneBy("users", "username", username);

    if (!user) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Invalid credentials: user not found",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Invalid credentials: password is incorrect",
      });
    }

    // Generate JWT token
    const token = generateToken(user);

    // Return user info and token (excluding password)
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      message: "Login successful",
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "An error occurred during login",
    });
  }
});

// POST /api/auth/logout (optional - mainly for client-side token removal)
router.post("/logout", (req, res) => {
  // In a JWT-based system, logout is typically handled client-side
  // by removing the token from storage
  res.json({
    message: "Logout successful",
    note: "Please remove the token from client storage",
  });
});

// GET /api/auth/verify (optional - to verify if token is still valid)
router.get("/verify", (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      valid: false,
      message: "No token provided",
    });
  }

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  const jwt = require("jsonwebtoken");
  const JWT_SECRET =
    process.env.JWT_SECRET ||
    "your-super-secret-jwt-key-change-this-in-production";

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const { password: _, ...userWithoutPassword } = decoded;
    res.json({
      valid: true,
      user: userWithoutPassword,
    });
  } catch (error) {
    res.status(401).json({
      valid: false,
      message: "Invalid or expired token",
    });
  }
});

module.exports = router;
