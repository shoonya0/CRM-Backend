const jwt = require("jsonwebtoken");

// JWT Secret (in production, use environment variable)
const JWT_SECRET =
  process.env.JWT_SECRET ||
  "your-super-secret-jwt-key-change-this-in-production";

// Generate JWT token
const generateToken = (user) => {
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "24h",
  });
};

// Verify JWT token middleware
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: "No token provided",
      message: "Authorization header is missing",
    });
  }

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        error: "Token expired",
        message: "Please login again",
      });
    }
    return res.status(401).json({
      error: "Invalid token",
      message: "Token verification failed",
    });
  }
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({
      error: "Forbidden",
      message: "Admin access required",
    });
  }
};

// Check if user is admin or sales_rep
const isAuthorized = (req, res, next) => {
  if (
    req.user &&
    (req.user.role === "admin" || req.user.role === "sales_rep")
  ) {
    next();
  } else {
    res.status(403).json({
      error: "Forbidden",
      message: "Insufficient permissions",
    });
  }
};

// Check if sales rep can access a specific lead
const canAccessLead = (lead, user) => {
  if (user.role === "admin") {
    return true;
  }
  if (user.role === "sales_rep" && lead.assignedTo === user.username) {
    return true;
  }
  return false;
};

module.exports = {
  generateToken,
  verifyToken,
  isAdmin,
  isAuthorized,
  canAccessLead,
};
