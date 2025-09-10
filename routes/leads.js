const express = require("express");
const { v4: uuidv4 } = require("uuid");
const {
  getAll,
  getById,
  create,
  update,
  remove,
  findBy,
} = require("../utils/database");
const { verifyToken, isAdmin, canAccessLead } = require("../middleware/auth");

const router = express.Router();

// GET /api/leads - Get all leads (filtered by role)
router.get("/", verifyToken, (req, res) => {
  try {
    let leads = getAll("leads");

    // Filter leads based on user role
    if (req.user.role === "sales_rep") {
      leads = leads.filter((lead) => lead.assignedTo === req.user.username);
    }

    res.json({
      message: "Leads retrieved successfully",
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error("Error fetching leads:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to fetch leads",
    });
  }
});

// GET /api/leads/:id - Get single lead by ID
router.get("/:id", verifyToken, (req, res) => {
  try {
    const lead = getById("leads", req.params.id);

    if (!lead) {
      return res.status(404).json({
        error: "Not Found",
        message: "Lead not found",
      });
    }

    // Check if user can access this lead
    if (!canAccessLead(lead, req.user)) {
      return res.status(403).json({
        error: "Forbidden",
        message: "You do not have permission to access this lead",
      });
    }

    res.json({
      message: "Lead retrieved successfully",
      lead,
    });
  } catch (error) {
    console.error("Error fetching lead:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to fetch lead",
    });
  }
});

// POST /api/leads - Create new lead (admin only)
router.post("/", verifyToken, isAdmin, (req, res) => {
  try {
    const { firstName, lastName, company, email, status, source, assignedTo } =
      req.body;

    // Validate required fields
    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        error: "Bad Request",
        message: "First name, last name, and email are required",
      });
    }

    // Create new lead
    const newLead = {
      id: `lead-${uuidv4()}`,
      firstName,
      lastName,
      company: company || "",
      email,
      status: status || "New",
      source: source || "Direct",
      assignedTo: assignedTo || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const createdLead = create("leads", newLead);

    res.status(201).json({
      message: "Lead created successfully",
      lead: createdLead,
    });
  } catch (error) {
    console.error("Error creating lead:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to create lead",
    });
  }
});

// PUT /api/leads/:id - Update lead
router.put("/:id", verifyToken, (req, res) => {
  try {
    const lead = getById("leads", req.params.id);

    if (!lead) {
      return res.status(404).json({
        error: "Not Found",
        message: "Lead not found",
      });
    }

    // Check if user can access this lead
    if (!canAccessLead(lead, req.user)) {
      return res.status(403).json({
        error: "Forbidden",
        message: "You do not have permission to update this lead",
      });
    }

    // Prepare updates (exclude id from being updated)
    const { id, ...updates } = req.body;
    updates.updatedAt = new Date().toISOString();

    // Update the lead
    const updatedLead = update("leads", req.params.id, updates);

    if (!updatedLead) {
      return res.status(500).json({
        error: "Internal Server Error",
        message: "Failed to update lead",
      });
    }

    res.json({
      message: "Lead updated successfully",
      lead: updatedLead,
    });
  } catch (error) {
    console.error("Error updating lead:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to update lead",
    });
  }
});

// DELETE /api/leads/:id - Delete lead (admin only)
router.delete("/:id", verifyToken, isAdmin, (req, res) => {
  try {
    const lead = getById("leads", req.params.id);

    if (!lead) {
      return res.status(404).json({
        error: "Not Found",
        message: "Lead not found",
      });
    }

    // Delete associated activities first
    const db = require("../utils/database").readDB();
    const activities = db.activities || [];
    db.activities = activities.filter(
      (activity) => activity.leadId !== req.params.id
    );
    require("../utils/database").writeDB(db);

    // Delete the lead
    const deleted = remove("leads", req.params.id);

    if (!deleted) {
      return res.status(500).json({
        error: "Internal Server Error",
        message: "Failed to delete lead",
      });
    }

    res.json({
      message: "Lead deleted successfully",
      deletedId: req.params.id,
    });
  } catch (error) {
    console.error("Error deleting lead:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to delete lead",
    });
  }
});

// GET /api/leads/:id/activities - Get activities for a lead
router.get("/:id/activities", verifyToken, (req, res) => {
  try {
    const lead = getById("leads", req.params.id);

    if (!lead) {
      return res.status(404).json({
        error: "Not Found",
        message: "Lead not found",
      });
    }

    // Check if user can access this lead
    if (!canAccessLead(lead, req.user)) {
      return res.status(403).json({
        error: "Forbidden",
        message: "You do not have permission to access this lead's activities",
      });
    }

    // Get activities for this lead
    const activities = findBy("activities", "leadId", req.params.id);

    res.json({
      message: "Activities retrieved successfully",
      leadId: req.params.id,
      count: activities.length,
      activities,
    });
  } catch (error) {
    console.error("Error fetching activities:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to fetch activities",
    });
  }
});

// POST /api/leads/:id/activities - Create activity for a lead
router.post("/:id/activities", verifyToken, (req, res) => {
  try {
    const lead = getById("leads", req.params.id);

    if (!lead) {
      return res.status(404).json({
        error: "Not Found",
        message: "Lead not found",
      });
    }

    // Check if user can access this lead
    if (!canAccessLead(lead, req.user)) {
      return res.status(403).json({
        error: "Forbidden",
        message: "You do not have permission to add activities to this lead",
      });
    }

    const { activityType, notes } = req.body;

    // Validate required fields
    if (!activityType) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Activity type is required",
      });
    }

    // Create new activity
    const newActivity = {
      id: `act-${uuidv4()}`,
      leadId: req.params.id,
      activityType,
      notes: notes || "",
      timestamp: new Date().toISOString(),
      createdBy: req.user.username,
    };

    const createdActivity = create("activities", newActivity);

    res.status(201).json({
      message: "Activity created successfully",
      activity: createdActivity,
    });
  } catch (error) {
    console.error("Error creating activity:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to create activity",
    });
  }
});

module.exports = router;
