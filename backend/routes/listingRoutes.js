const express = require('express');
const Listing = require('../models/Listing');
const Application = require('../models/Application');
const { protect, allow } = require('../middleware/auth');
const { pick, notFound, sameId, escapeRegex, queryString } = require('../utils/http');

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
