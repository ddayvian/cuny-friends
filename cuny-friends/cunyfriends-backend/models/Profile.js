const mongoose = require("mongoose");

const ProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },

  name: { type: String, required: true },
  school: { type: String, required: true },
  major: { type: String, required: true },
  minor: { type: String },

  profilePicture: { type: String },

  interests: {
    type: [String],
    default: [],
  },

  lookingFor: {
    type: [String],
    default: [],
  },

  borough: { type: String },

  clubs: [{  // ← ADD THIS
    type: mongoose.Schema.Types.ObjectId,
    ref: "Club",
  }],

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Profile", ProfileSchema);