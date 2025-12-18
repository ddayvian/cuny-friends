const express = require("express");
const router = express.Router();
const Profile = require("../models/Profile");
const authMiddleware = require("../middleware/authMiddleware");

// GET MATCHES FOR CURRENT USER
router.get("/", authMiddleware, async (req, res) => {
  try {
    console.log("=== FETCHING MATCHES ===");
    console.log("User ID:", req.user._id);

    // Get current user's profile
    const currentProfile = await Profile.findOne({ user: req.user._id });
    
    if (!currentProfile) {
      return res.status(404).json({ message: "Profile not found. Please create your profile first." });
    }

    // Get all other profiles (excluding current user)
    const allProfiles = await Profile.find({ user: { $ne: req.user._id } })
      .populate('user', 'name email');

    // Calculate match score for each profile
    const matches = allProfiles.map(profile => {
      let score = 0;
      let matchDetails = {
        interests: 0,
        school: false,
        borough: false,
        major: false,
        minor: false,
        lookingFor: 0,
      };

      // 1. INTERESTS - 5 points per shared interest
      const sharedInterests = currentProfile.interests.filter(interest => 
        profile.interests.includes(interest)
      );
      matchDetails.interests = sharedInterests.length;
      score += sharedInterests.length * 5;

      // 2. SCHOOL - 20 points if same school
      if (currentProfile.school === profile.school) {
        matchDetails.school = true;
        score += 20;
      }

      // 3. BOROUGH - 10 points if same borough
      if (currentProfile.borough && profile.borough && currentProfile.borough === profile.borough) {
        matchDetails.borough = true;
        score += 10;
      }

      // 4. MAJOR - 15 points if same major
      if (currentProfile.major.toLowerCase() === profile.major.toLowerCase()) {
        matchDetails.major = true;
        score += 15;
      }

      // 5. MINOR - 10 points if same minor
      if (currentProfile.minor && profile.minor && 
          currentProfile.minor.toLowerCase() === profile.minor.toLowerCase()) {
        matchDetails.minor = true;
        score += 10;
      }

      // 6. LOOKING FOR - 8 points per shared lookingFor
      const sharedLookingFor = currentProfile.lookingFor.filter(item => 
        profile.lookingFor.includes(item)
      );
      matchDetails.lookingFor = sharedLookingFor.length;
      score += sharedLookingFor.length * 8;

      return {
        profile: {
          _id: profile._id,
          name: profile.name,
          school: profile.school,
          major: profile.major,
          minor: profile.minor,
          borough: profile.borough,
          interests: profile.interests,
          lookingFor: profile.lookingFor,
          profilePicture: profile.profilePicture,
          user: profile.user,
        },
        score,
        matchDetails,
        matchPercentage: Math.min(Math.round((score / 78) * 100), 100), // 78 is max possible score
      };
    });

    // Sort by score (highest first)
    matches.sort((a, b) => b.score - a.score);

    console.log(`Found ${matches.length} potential matches`);
    res.json(matches);
  } catch (err) {
    console.error("Get matches error:", err);
    res.status(500).json({ message: "Failed to fetch matches", error: err.message });
  }
});

module.exports = router;