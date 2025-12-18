const express = require("express");
const router = express.Router();
const Profile = require("../models/Profile");
const authMiddleware = require("../middleware/authMiddleware");

// CREATE OR UPDATE PROFILE
router.post("/", authMiddleware, async (req, res) => {
  try {
    console.log("=== PROFILE SAVE REQUEST ===");
    console.log("User:", req.user);
    console.log("User ID:", req.user._id);
    console.log("Request Body:", req.body);
    console.log("Request Headers:", req.headers);

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body, user: req.user._id },
      { new: true, upsert: true, runValidators: true }
    );

    console.log("Profile saved successfully:", profile);
    res.json(profile);
  } catch (err) {
    console.error("Profile save error:", err);
    res.status(500).json({ message: "Profile save failed", error: err.message });
  }
});

// GET MY PROFILE
router.get("/me", authMiddleware, async (req, res) => {
  try {
    console.log("=== FETCHING PROFILE ===");
    console.log("User ID:", req.user._id);

    const profile = await Profile.findOne({ user: req.user._id })
      .populate('clubs'); // ← This populates club details
    
    console.log("Profile found:", profile);
    
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    
    res.json(profile);
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ message: "Fetch failed", error: err.message });
  }
});

module.exports = router;