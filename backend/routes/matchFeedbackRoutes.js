const express = require('express');
const MatchFeedback = require('../models/MatchFeedback');
const User = require('../models/User');
const { protect, allow } = require('../middleware/auth');
const { pick, notFound, sameId } = require('../utils/http');
const { noteFeedback } = require('../services/matchModel');

const router = express.Router();
router.use(protect, allow('user', 'admin'));

const EDITABLE = ['liked', 'rating', 'comment'];

const isOwner = (req, fb) => sameId(fb.user, req.user.id);
const canView = (req, fb) => req.user.role === 'admin' || isOwner(req, fb);

router.post('/', allow('user'), async (req, res) => {
  const matchedUser = req.body?.matchedUser;
  if (!matchedUser) return res.status(400).json({ message: 'matchedUser is required' });
  if (sameId(matchedUser, req.user.id)) return res.status(400).json({ message: 'Cannot give feedback on yourself' });
  if (!(await User.exists({ _id: matchedUser, role: 'user' }))) return notFound(res, 'Matched user');

  const feedback = await MatchFeedback.create({
    ...pick(req.body, [...EDITABLE, 'scoreShown']),
    user: req.user.id,
    matchedUser,
  });
  noteFeedback();
  return res.status(201).json(feedback);
});

// Users: their own feedback. Admin: all (?user= filter).
router.get('/', async (req, res) => {
  const filter = {};
  if (req.user.role !== 'admin') filter.user = req.user.id;
  else if (typeof req.query.user === 'string') filter.user = req.query.user;
  res.json(await MatchFeedback.find(filter).populate('matchedUser', 'name').sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  const feedback = await MatchFeedback.findById(req.params.id).populate('matchedUser', 'name');
  if (!feedback || !canView(req, feedback)) return notFound(res, 'Feedback');
  return res.json(feedback);
});

router.patch('/:id', allow('user'), async (req, res) => {
  const feedback = await MatchFeedback.findById(req.params.id);
  if (!feedback || !isOwner(req, feedback)) return notFound(res, 'Feedback');
  feedback.set(pick(req.body, EDITABLE));
  await feedback.save();
  noteFeedback();
  return res.json(feedback);
});

router.delete('/:id', async (req, res) => {
  const feedback = await MatchFeedback.findById(req.params.id);
  if (!feedback || !canView(req, feedback)) return notFound(res, 'Feedback');
  await feedback.deleteOne();
  return res.status(204).end();
});

module.exports = router;
