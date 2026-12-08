const express = require('express');
const Profile = require('../models/Profile');
const { protect, allow } = require('../middleware/auth');
const { pick, notFound } = require('../utils/http');
const { refreshBioEmbedding } = require('../services/embeddings');
const { invalidateBioCorpus } = require('../services/textSimilarity');

const router = express.Router();
router.use(protect);

const FIELDS = [
  'city', 'area', 'budgetMin', 'budgetMax', 'sleepSchedule', 'cleanliness', 'noiseTolerance',
  'guestsFrequency', 'smokes', 'okWithSmoker', 'diet', 'workMode', 'interests', 'bio',
];

// Own profile
router.get('/me', allow('user'), async (req, res) => {
  const profile = await Profile.findOne({ user: req.user.id });
  if (!profile) return notFound(res, 'Profile');
  return res.json(profile);
});

// Create or update own profile (partial updates allowed once it exists)
router.put('/me', allow('user'), async (req, res) => {
  let profile = await Profile.findOne({ user: req.user.id });
  const created = !profile;
  if (created) profile = new Profile({ user: req.user.id });
  profile.set(pick(req.body, FIELDS));
  const bioChanged = profile.isModified('bio');
  await refreshBioEmbedding(profile);
  await profile.save();
  if (bioChanged) invalidateBioCorpus();
  return res.status(created ? 201 : 200).json(profile);
});

router.delete('/me', allow('user'), async (req, res) => {
  const { deletedCount } = await Profile.deleteOne({ user: req.user.id });
  if (!deletedCount) return notFound(res, 'Profile');
  return res.status(204).end();
});

// All profiles (admin)
router.get('/', allow('admin'), async (req, res) => {
  res.json(await Profile.find().populate('user', 'name email').sort({ createdAt: -1 }));
});

// Another user's profile (for viewing a suggested roommate); email not exposed.
router.get('/:id', allow('user', 'admin'), async (req, res) => {
  const profile = await Profile.findById(req.params.id).populate('user', 'name');
  if (!profile) return notFound(res, 'Profile');
  return res.json(profile);
});

module.exports = router;
