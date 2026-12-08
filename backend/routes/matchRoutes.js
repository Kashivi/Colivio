const express = require('express');
const mongoose = require('mongoose');
const { protect, allow } = require('../middleware/auth');
const { findMatches, findMutualMatches, NoProfileError } = require('../services/matching');

const router = express.Router();
router.use(protect, allow('user'));

// GET /api/matches?limit=20&listing=<id> — the logged-in user's ranked roommate matches.
router.get('/', async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
  const listingId = typeof req.query.listing === 'string' && mongoose.isValidObjectId(req.query.listing)
    ? req.query.listing
    : undefined;
  try {
    return res.json(await findMatches(req.user.id, { limit, listingId }));
  } catch (err) {
    if (err instanceof NoProfileError) return res.status(404).json({ message: err.message });
    throw err;
  }
});

// GET /api/matches/mutual — people who liked the user back (contact details shared).
router.get('/mutual', async (req, res) => {
  res.json(await findMutualMatches(req.user.id));
});

module.exports = router;
