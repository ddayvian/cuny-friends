require('dotenv').config({ path: '.env' });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const profileRoutes = require("./routes/profile");
const clubRoutes = require("./routes/clubs");
const matchesRoutes = require("./routes/matches"); // ← ADD THIS

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Server is reachable!' });
});

// Routes
app.use('/auth', authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/matches", matchesRoutes); // ← ADD THIS

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
      console.log(`✅ Test URL: http://localhost:${PORT}/test`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });