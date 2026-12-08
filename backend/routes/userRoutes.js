const express = require('express');
const User = require('../models/User');
const { protect, allow } = require('../middleware/auth');
const { notFound } = require('../utils/http');

const router = express.Router();
router.use(protect);

// GET /api/users/me — the logged-in account.
router.get('/me', async (req, res) => {
  const user = await User.findById(req.user.id).select('name email role skill createdAt').lean();
  if (!user) return notFound(res, 'User');
  return res.json(user);
});

// GET /api/users/technicians — for sellers/admins assigning maintenance work.
router.get('/technicians', allow('seller', 'admin'), async (req, res) => {
  res.json(
    await User.find({ role: 'technician', suspended: { $ne: true } })
      .select('name skill')
      .sort({ name: 1 })
      .lean()
  );
});

module.exports = router;
