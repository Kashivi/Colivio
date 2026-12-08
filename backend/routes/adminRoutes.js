// Admin-only platform overview, user management and match-model controls.
const express = require('express');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const Listing = require('../models/Listing');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const MatchFeedback = require('../models/MatchFeedback');
const MatchModel = require('../models/MatchModel');
const Profile = require('../models/Profile');
const User = require('../models/User');
const { protect, allow } = require('../middleware/auth');
const { notFound, sameId, escapeRegex, queryString } = require('../utils/http');
const { describe, getActiveModel, train } = require('../services/matchModel');

const router = express.Router();
router.use(protect, allow('admin'));

const DAY = 24 * 60 * 60 * 1000;

// { value: count } from an aggregation grouped on `field`.
const countBy = async (Model, field) => {
  const rows = await Model.aggregate([{ $group: { _id: `$${field}`, n: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((r) => [r._id ?? 'unknown', r.n]));
};

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  const now = Date.now();
  const [
    usersByRole, suspended, newLast30, newPrev30, profiles,
    listingsByStatus, beds, applicationsByStatus, maintenanceByStatus,
    feedbackTotal, likes, mutualPairs, recentUsers,
  ] = await Promise.all([
    countBy(User, 'role'),
    User.countDocuments({ suspended: true }),
    User.countDocuments({ createdAt: { $gte: new Date(now - 30 * DAY) } }),
    User.countDocuments({ createdAt: { $gte: new Date(now - 60 * DAY), $lt: new Date(now - 30 * DAY) } }),
    Profile.estimatedDocumentCount(),
    countBy(Listing, 'status'),
    Listing.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: null, total: { $sum: '$totalBeds' }, available: { $sum: '$availableBeds' } } },
    ]),
    countBy(Application, 'status'),
    countBy(MaintenanceRequest, 'status'),
    MatchFeedback.estimatedDocumentCount(),
    MatchFeedback.countDocuments({ liked: true }),
    // A mutual match is a like whose reverse like also exists; each pair is counted twice.
    MatchFeedback.aggregate([
      { $match: { liked: true } },
      {
        $lookup: {
          from: 'matchfeedbacks',
          let: { u: '$user', m: '$matchedUser' },
          pipeline: [
            { $match: { $expr: { $and: [{ $eq: ['$user', '$$m'] }, { $eq: ['$matchedUser', '$$u'] }, { $eq: ['$liked', true] }] } } },
            { $limit: 1 },
          ],
          as: 'back',
        },
      },
      { $match: { 'back.0': { $exists: true } } },
      { $count: 'n' },
    ]),
    User.find().select('name email role suspended createdAt').sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  const ratings = await MatchFeedback.aggregate([
    { $match: { rating: { $gte: 1 } } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);

  res.json({
    users: {
      byRole: usersByRole,
      total: Object.values(usersByRole).reduce((a, b) => a + b, 0),
      suspended,
      newLast30Days: newLast30,
      newPrevious30Days: newPrev30,
      withSurvey: profiles,
      recent: recentUsers,
    },
    listings: {
      byStatus: listingsByStatus,
      totalBeds: beds[0]?.total || 0,
      availableBeds: beds[0]?.available || 0,
    },
    applications: applicationsByStatus,
    maintenance: maintenanceByStatus,
    matching: {
      feedback: feedbackTotal,
      likes,
      likeRate: feedbackTotal ? likes / feedbackTotal : null,
      mutualMatches: Math.floor((mutualPairs[0]?.n || 0) / 2),
      roommateRatings: ratings[0]?.n || 0,
      averageRating: ratings[0]?.avg ?? null,
    },
    system: {
      database: ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] || 'unknown',
      uptimeSeconds: Math.round(process.uptime()),
      memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      node: process.version,
    },
  });
});

// GET /api/admin/users?role=&q=
router.get('/users', async (req, res) => {
  const filter = {};
  const role = queryString(req.query.role);
  if (role && User.ROLES.includes(role)) filter.role = role;
  const q = queryString(req.query.q);
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  res.json(await User.find(filter).select('name email role skill suspended createdAt').sort({ createdAt: -1 }).limit(200).lean());
});

// PATCH /api/admin/users/:id  { suspended: boolean }
router.patch('/users/:id', async (req, res) => {
  const { suspended } = req.body || {};
  if (typeof suspended !== 'boolean') return res.status(400).json({ message: 'suspended must be true or false' });
  if (sameId(req.params.id, req.user.id)) return res.status(400).json({ message: 'You cannot suspend yourself' });
  const user = await User.findById(req.params.id);
  if (!user) return notFound(res, 'User');
  if (user.role === 'admin') return res.status(400).json({ message: 'Admin accounts cannot be suspended here' });
  user.suspended = suspended;
  await user.save();
  return res.json({ _id: user._id, suspended: user.suspended });
});

// GET /api/admin/model — the model in use and the training history.
router.get('/model', async (req, res) => {
  const active = await getActiveModel();
  const history = await MatchModel.find()
    .select('source nSamples nPositive metrics note createdAt')
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();
  res.json({
    active: {
      source: active.source,
      trainedAt: active.trainedAt,
      nSamples: active.nSamples || 0,
      weights: describe(active),
    },
    history,
  });
});

// POST /api/admin/model/retrain
router.post('/model/retrain', async (req, res) => {
  const model = await train();
  res.json(model);
});

module.exports = router;
