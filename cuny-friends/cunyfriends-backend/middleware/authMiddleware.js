const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    console.log('=== AUTH MIDDLEWARE ===');
    console.log('Authorization header:', authHeader ? 'exists' : 'missing');

    // Check if the header exists and starts with "Bearer"
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log('No valid authorization header');
      return res.status(401).json({ message: "Authorization denied. No token." });
    }

    // Extract token
    const token = authHeader.split(" ")[1];
    console.log('Token extracted:', token ? 'yes' : 'no');

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_key");
    console.log('Token decoded:', decoded);

    // Attach user info to request
    req.user = await User.findById(decoded.id).select("-password");
    console.log('User found:', req.user ? req.user.email : 'not found');

    if (!req.user) {
      console.log('User not found in database');
      return res.status(401).json({ message: "User not found" });
    }

    next(); // Continue to the next middleware or route handler
  } catch (err) {
    console.error("Auth middleware error:", err.message);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = authMiddleware;
