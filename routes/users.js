const express = require("express");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const {
  getAll,
  getById,
  create,
  update,
  remove,
  findOneBy,
} = require("../utils/database");
const { verifyToken, isAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/users - Get all users (admin only)
router.get("/", verifyToken, isAdmin, (req, res) => {
  try {
    const users = getAll("users");

    // Remove passwords from response
    const usersWithoutPasswords = users.map((user) => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    res.json({
      message: "Users retrieved successfully",
      count: usersWithoutPasswords.length,
      users: usersWithoutPasswords,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to fetch users",
    });
  }
});

// GET /api/users/:id - Get single user by ID (admin only)
router.get("/:id", verifyToken, isAdmin, (req, res) => {
  try {
    const user = getById("users", req.params.id);

    if (!user) {
      return res.status(404).json({
        error: "Not Found",
        message: "User not found",
      });
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    res.json({
      message: "User retrieved successfully",
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to fetch user",
    });
  }
});

// POST /api/users - Create new user (admin only)
router.post("/", verifyToken, isAdmin, async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // Validate required fields
    if (!username || !password || !role) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Username, password, and role are required",
      });
    }

    // Validate role
    if (!["admin", "sales_rep"].includes(role)) {
      return res.status(400).json({
        error: "Bad Request",
        message: 'Role must be either "admin" or "sales_rep"',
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
      role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const createdUser = create("users", newUser);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = createdUser;

    res.status(201).json({
      message: "User created successfully",
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to create user",
    });
  }
});

// PUT /api/users/:id - Update user (admin only)
router.put("/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const user = getById("users", req.params.id);

    if (!user) {
      return res.status(404).json({
        error: "Not Found",
        message: "User not found",
      });
    }

    const { username, password, role } = req.body;
    const updates = {};

    // Validate and prepare updates
    if (username) {
      // Check if new username already exists (excluding current user)
      const existingUser = findOneBy("users", "username", username);
      if (existingUser && existingUser.id !== req.params.id) {
        return res.status(409).json({
          error: "Conflict",
          message: "Username already exists",
        });
      }
      updates.username = username;
    }

    if (password) {
      // Hash new password
      updates.password = await bcrypt.hash(password, 10);
    }

    if (role) {
      // Validate role
      if (!["admin", "sales_rep"].includes(role)) {
        return res.status(400).json({
          error: "Bad Request",
          message: 'Role must be either "admin" or "sales_rep"',
        });
      }
      updates.role = role;
    }

    // Add updated timestamp
    updates.updatedAt = new Date().toISOString();

    // Update the user
    const updatedUser = update("users", req.params.id, updates);

    if (!updatedUser) {
      return res.status(500).json({
        error: "Internal Server Error",
        message: "Failed to update user",
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = updatedUser;

    res.json({
      message: "User updated successfully",
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to update user",
    });
  }
});

// DELETE /api/users/:id - Delete user (admin only)
router.delete("/:id", verifyToken, isAdmin, (req, res) => {
  try {
    const user = getById("users", req.params.id);

    if (!user) {
      return res.status(404).json({
        error: "Not Found",
        message: "User not found",
      });
    }

    // Prevent deleting the last admin
    const allUsers = getAll("users");
    const adminUsers = allUsers.filter((u) => u.role === "admin");
    if (user.role === "admin" && adminUsers.length === 1) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Cannot delete the last admin user",
      });
    }

    // Update leads assigned to this user (set assignedTo to null)
    const db = require("../utils/database").readDB();
    const leads = db.leads || [];
    leads.forEach((lead) => {
      if (lead.assignedTo === user.username) {
        lead.assignedTo = null;
        lead.updatedAt = new Date().toISOString();
      }
    });
    require("../utils/database").writeDB(db);

    // Delete the user
    const deleted = remove("users", req.params.id);

    if (!deleted) {
      return res.status(500).json({
        error: "Internal Server Error",
        message: "Failed to delete user",
      });
    }

    res.json({
      message: "User deleted successfully",
      deletedId: req.params.id,
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to delete user",
    });
  }
});

module.exports = router;
