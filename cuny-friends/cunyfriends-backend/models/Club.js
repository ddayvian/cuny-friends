const mongoose = require("mongoose");

const ClubSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  school: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Academic', 'Sports', 'Arts', 'Technology', 'Social', 'Cultural', 'Service', 'Other'],
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  }],
  meetingInfo: {
    type: String,
  },
  contactEmail: {
    type: String,
  },
  clubImage: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Club", ClubSchema);