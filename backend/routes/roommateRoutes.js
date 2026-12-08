// Roommate matching for the external Omnidium integration (server-to-server,
// authenticated with an API key rather than a user JWT).
const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const { findMatches, NoProfileError } = require('../services/matching');

const router = express.Router();

// Rejects every request when OMNIDIUM_SECRET_API_KEY is unset.
const verifyOmnidiumAPIKey = (req, res, next) => {
  const expected = process.env.OMNIDIUM_SECRET_API_KEY;
  const given = req.headers['x-omnidium-api-key'];
  const ok =
    Boolean(expected) &&
    typeof given === 'string' &&
    given.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (!ok) return res.status(401).json({ message: 'Unauthorized: Invalid API Key' });
  return next();
};

// POST /api/omnidium/match-roommates  { existingUserId, limit? }
router.post('/match-roommates', verifyOmnidiumAPIKey, async (req, res) => {
  const { existingUserId, limit } = req.body || {};
  if (!existingUserId || !mongoose.isValidObjectId(existingUserId)) {
    return res.status(400).json({ success: false, message: 'A valid existingUserId is required.' });
  }

  try {
    const { matches } = await findMatches(existingUserId, {
      limit: Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50),
    });
    return res.json({
      success: true,
      message: matches.length ? 'Roommate matches found.' : 'No suitable roommates found at this time.',
      matches: matches.map((m) => ({
        id: m.userId,
        name: m.name,
        compatibilityScore: m.score,
        reasons: m.reasons,
      })),
    });
  } catch (err) {
    if (err instanceof NoProfileError) {
      return res.status(404).json({ success: false, message: 'This user has not completed the roommate survey.' });
    }
    throw err;
  }
});

module.exports = router;
