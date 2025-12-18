const express = require("express");
const router = express.Router();
const Club = require("../models/Club");
const Profile = require("../models/Profile");
const authMiddleware = require("../middleware/authMiddleware");

// GET ALL CLUBS
router.get("/", async (req, res) => {
  try {
    console.log("=== FETCHING ALL CLUBS ===");
    
    const clubs = await Club.find()
      .populate('creator', 'name email')
      .sort({ createdAt: -1 });
    
    console.log(`Found ${clubs.length} clubs`);
    res.json(clubs);
  } catch (err) {
    console.error("Get clubs error:", err);
    res.status(500).json({ message: "Failed to fetch clubs", error: err.message });
  }
});

// GET SINGLE CLUB
router.get("/:id", async (req, res) => {
  try {
    console.log("=== FETCHING CLUB ===");
    console.log("Club ID:", req.params.id);
    
    const club = await Club.findById(req.params.id)
      .populate('creator', 'name email')
      .populate('members', 'name email');
    
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }
    
    console.log("Club found:", club.name);
    res.json(club);
  } catch (err) {
    console.error("Get club error:", err);
    res.status(500).json({ message: "Failed to fetch club", error: err.message });
  }
});

// CREATE CLUB
router.post("/", authMiddleware, async (req, res) => {
  try {
    console.log("=== CREATE CLUB REQUEST ===");
    console.log("User:", req.user._id);
    console.log("Club data:", req.body);

    const newClub = new Club({
      ...req.body,
      creator: req.user._id,
      members: [req.user._id], // Creator automatically joins
    });

    await newClub.save();
    console.log("Club created successfully:", newClub.name);

    // Add club to user's profile
    await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $addToSet: { clubs: newClub._id } }
    );

    console.log("Club added to user profile");
    res.status(201).json(newClub);
  } catch (err) {
    console.error("Create club error:", err);
    res.status(500).json({ message: "Failed to create club", error: err.message });
  }
});

// JOIN CLUB
router.post("/:id/join", authMiddleware, async (req, res) => {
  try {
    console.log("=== JOIN CLUB REQUEST ===");
    console.log("User:", req.user._id);
    console.log("Club ID:", req.params.id);

    const club = await Club.findById(req.params.id);
    
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }

    // Check if already a member
    if (club.members.includes(req.user._id)) {
      return res.status(400).json({ message: "Already a member of this club" });
    }

    // Add user to club members
    club.members.push(req.user._id);
    await club.save();

    // Add club to user's profile
    await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $addToSet: { clubs: club._id } }
    );

    console.log("User joined club successfully");
    res.json({ message: "Successfully joined club", club });
  } catch (err) {
    console.error("Join club error:", err);
    res.status(500).json({ message: "Failed to join club", error: err.message });
  }
});

// LEAVE CLUB
router.post("/:id/leave", authMiddleware, async (req, res) => {
  try {
    console.log("=== LEAVE CLUB REQUEST ===");
    console.log("User:", req.user._id);
    console.log("Club ID:", req.params.id);

    const club = await Club.findById(req.params.id);
    
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }

    // Remove user from club members
    club.members = club.members.filter(member => member.toString() !== req.user._id.toString());
    await club.save();

    // Remove club from user's profile
    await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { clubs: club._id } }
    );

    console.log("User left club successfully");
    res.json({ message: "Successfully left club" });
  } catch (err) {
    console.error("Leave club error:", err);
    res.status(500).json({ message: "Failed to leave club", error: err.message });
  }
});

// UPDATE CLUB (only creator can update)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    console.log("=== UPDATE CLUB REQUEST ===");
    console.log("User:", req.user._id);
    console.log("Club ID:", req.params.id);
    console.log("Update data:", req.body);

    const club = await Club.findById(req.params.id);
    
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }

    // Check if user is the creator
    if (club.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the creator can edit this club" });
    }

    // Update club
    const updatedClub = await Club.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        description: req.body.description,
        school: req.body.school,
        category: req.body.category,
        meetingInfo: req.body.meetingInfo,
        contactEmail: req.body.contactEmail,
      },
      { new: true, runValidators: true }
    );

    console.log("Club updated successfully:", updatedClub.name);
    res.json(updatedClub);
  } catch (err) {
    console.error("Update club error:", err);
    res.status(500).json({ message: "Failed to update club", error: err.message });
  }
});

// DELETE CLUB (only creator can delete)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    console.log("=== DELETE CLUB REQUEST ===");
    console.log("User:", req.user._id);
    console.log("Club ID:", req.params.id);
    
    const club = await Club.findById(req.params.id);
    
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }

    // Check if user is the creator
    if (club.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the creator can delete this club" });
    }

    // Remove club from all members' profiles
    await Profile.updateMany(
      { clubs: club._id },
      { $pull: { clubs: club._id } }
    );

    await Club.findByIdAndDelete(req.params.id);

    console.log("Club deleted successfully");
    res.json({ message: "Club deleted successfully" });
  } catch (err) {
    console.error("Delete club error:", err);
    res.status(500).json({ message: "Failed to delete club", error: err.message });
  }
});

module.exports = router;