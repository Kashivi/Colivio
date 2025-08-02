// routes/userRoutes.js
const express = require('express');
const router = express.Router();

const mockUser = {
  id : 3,
  name: "Ananya Sharma",
  email: "ananya@example.com",
  password : 12344,
  roomNumber: "B-204"
};

const mockRequests = [
  { id: 1, issue: "Broken Light", status: "Resolved" },
  { id: 2, issue: "WiFi not working", status: "Pending" },
  { id: 3, issue: "AC leaking", status: "In Progress" }
];

// Get user profile
router.get('/profile', (req, res) => {
  res.json(mockUser);
});

// Get user requests
router.get('/requests', (req, res) => {
  res.json(mockRequests);
});

module.exports = router;
