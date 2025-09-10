const express = require("express");
const cors = require("cors");
const path = require("path");

// Load environment variables
require("dotenv").config();

// Import routes
const authRoutes = require("./routes/auth");
const leadsRoutes = require("./routes/leads");
const usersRoutes = require("./routes/users");

// Create Express app
const app = express();

// Port configuration
const PORT = process.env.PORT || 5000;

// app.options("*", cors());

// Middleware
app.use(
  cors({
    origin: "*", // In production, specify your frontend URL
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Root route handler
app.get("/", (req, res) => {
  res.status(200).json({
    message: "CS-CRM API Server",
    endpoints: ["api/auth", "api/leads", "api/users", "api/health"],
  });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Mini CRM Backend is running",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadsRoutes);
app.use("/api/users", usersRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error handler:", err);

  // Handle different error types
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "Validation Error",
      message: err.message,
    });
  }

  if (err.name === "UnauthorizedError") {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Invalid or missing authentication",
    });
  }

  // Default error response
  res.status(err.status || 500).json({
    error: "Internal Server Error",
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "An unexpected error occurred",
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      error: "Not Found",
      message: "The requested endpoint does not exist",
      path: req.path,
    });
  });
});

// Start server (only when running locally)
if (!process.env.VERCEL && require.main === module) {
  app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
}
module.exports = app;
