const express = require('express');
const Listing = require('../models/Listing');
const Application = require('../models/Application');
const MatchFeedback = require('../models/MatchFeedback');
const Profile = require('../models/Profile');
const { protect, allow } = require('../middleware/auth');
const { pick, notFound, sameId, escapeRegex, queryString } = require('../utils/http');
const { cityQuery } = require('../services/matchFeatures');

const router = express.Router();
router.use(protect);

const FIELDS = [
  'title', 'description', 'city', 'area', 'address', 'rent', 'deposit', 'roomType',
  'totalBeds', 'availableBeds', 'amenities', 'images', 'availableFrom', 'status',
];

const canManage = (req, listing) => req.user.role === 'admin' || sameId(listing.seller, req.user.id);

// Browse active listings. ?mine=true -> the caller's own listings (any status).
// Filters: ?city=, ?minRent=, ?maxRent=. Admins see every status.
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.mine === 'true') filter.seller = req.user.id;
  else if (req.user.role !== 'admin') filter.status = 'active';

  const city = queryString(req.query.city);
  if (city) filter.city = new RegExp(`^${escapeRegex(city)}$`, 'i');

  const minRent = Number(queryString(req.query.minRent));
  const maxRent = Number(queryString(req.query.maxRent));
  if (Number.isFinite(minRent) || Number.isFinite(maxRent)) {
    filter.rent = {};
    if (Number.isFinite(minRent)) filter.rent.$gte = minRent;
    if (Number.isFinite(maxRent)) filter.rent.$lte = maxRent;
  }

  res.json(await Listing.find(filter).populate('seller', 'name').sort({ createdAt: -1 }));
});

const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

// How well a listing fits a roommate profile: budget (main factor), preferred area,
// and whether people the user liked as roommates applied there too.
const listingFit = (listing, profile, likedApplicants) => {
  const { rent } = listing;
  let budget;
  const reasons = [];
  if (rent >= profile.budgetMin && rent <= profile.budgetMax) {
    budget = 1;
    reasons.push(`Rent ${rupees(rent)} is within your budget`);
  } else if (rent < profile.budgetMin) {
    budget = 0.9;
    reasons.push(`Rent ${rupees(rent)} is below your budget`);
  } else {
    // Up to 30% over budget is shown, with a falling score.
    budget = Math.max(0, 1 - (rent - profile.budgetMax) / (0.3 * profile.budgetMax));
  }
  if (budget === 0) return null;

  let area = 0.5;
  if (profile.area && listing.area) {
    area = profile.area.trim().toLowerCase() === listing.area.trim().toLowerCase() ? 1 : 0;
    if (area) reasons.push(`In ${listing.area}, your preferred area`);
  }

  const social = Math.min(likedApplicants, 2) * 0.05;
  if (likedApplicants) {
    reasons.push(`${likedApplicants} ${likedApplicants === 1 ? 'person' : 'people'} you liked as a roommate applied here`);
  }
  return { fitScore: Math.round(Math.min(1, 0.75 * budget + 0.25 * area + social) * 100), fitReasons: reasons };
};

// GET /api/listings/recommended — active listings with free beds in the user's
// city, ranked by fit with their roommate survey.
router.get('/recommended', allow('user'), async (req, res) => {
  const profile = await Profile.findOne({ user: req.user.id }).lean();
  if (!profile) return res.status(404).json({ message: 'Complete the roommate survey to see recommended places' });

  const listings = await Listing.find({
    status: 'active',
    availableBeds: { $gt: 0 },
    city: cityQuery(profile.city),
  })
    .populate('seller', 'name')
    .lean();

  const listingIds = listings.map((l) => l._id);
  const [mine, liked] = await Promise.all([
    Application.find({ applicant: req.user.id, listing: { $in: listingIds } }).select('listing status').lean(),
    MatchFeedback.find({ user: req.user.id, liked: true }).distinct('matchedUser'),
  ]);
  const likedCounts = liked.length
    ? await Application.aggregate([
      { $match: { listing: { $in: listingIds }, applicant: { $in: liked }, status: { $in: ['pending', 'approved'] } } },
      { $group: { _id: '$listing', n: { $sum: 1 } } },
    ])
    : [];
  const likedBy = new Map(likedCounts.map((r) => [String(r._id), r.n]));
  const myStatus = new Map(mine.map((a) => [String(a.listing), a.status]));

  const ranked = listings
    .map((l) => {
      const fit = listingFit(l, profile, likedBy.get(String(l._id)) || 0);
      return fit && { ...l, ...fit, myApplicationStatus: myStatus.get(String(l._id)) || null };
    })
    .filter(Boolean)
    .sort((a, b) => b.fitScore - a.fitScore || a.rent - b.rent)
    .slice(0, 30);

  return res.json(ranked);
});

router.get('/:id', async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('seller', 'name');
  if (!listing || (listing.status !== 'active' && !canManage(req, listing))) return notFound(res, 'Listing');
  return res.json(listing);
});

router.post('/', allow('seller', 'admin'), async (req, res) => {
  const listing = await Listing.create({ ...pick(req.body, FIELDS), seller: req.user.id });
  res.status(201).json(listing);
});

router.patch('/:id', allow('seller', 'admin'), async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing || !canManage(req, listing)) return notFound(res, 'Listing');
  listing.set(pick(req.body, FIELDS));
  await listing.save();
  return res.json(listing);
});

// Deleting a listing also deletes its applications.
router.delete('/:id', allow('seller', 'admin'), async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing || !canManage(req, listing)) return notFound(res, 'Listing');
  await Application.deleteMany({ listing: listing._id });
  await listing.deleteOne();
  return res.status(204).end();
});

module.exports = router;
