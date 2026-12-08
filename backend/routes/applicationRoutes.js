const express = require('express');
const Application = require('../models/Application');
const Listing = require('../models/Listing');
const { protect, allow } = require('../middleware/auth');
const { pick, notFound, sameId } = require('../utils/http');

const router = express.Router();
router.use(protect, allow('user', 'seller', 'admin'));

const FIELDS = ['message', 'moveInDate'];
const POPULATE = [
  { path: 'listing', select: 'title city area rent seller status' },
  { path: 'applicant', select: 'name email' },
];

const isApplicant = (req, app) => sameId(app.applicant, req.user.id);
const isListingSeller = (req, app) => app.listing && sameId(app.listing.seller, req.user.id);
const canView = (req, app) => req.user.role === 'admin' || isApplicant(req, app) || isListingSeller(req, app);

// Apply to a listing. Re-applying after withdrawing reopens the old application.
router.post('/', allow('user'), async (req, res) => {
  const listingId = req.body?.listing;
  if (!listingId) return res.status(400).json({ message: 'listing is required' });
  const listing = await Listing.findById(listingId);
  if (!listing || listing.status !== 'active') return notFound(res, 'Listing');

  const fields = pick(req.body, FIELDS);
  const existing = await Application.findOne({ listing: listing._id, applicant: req.user.id });
  if (existing && existing.status !== 'withdrawn') {
    return res.status(409).json({ message: 'You have already applied to this listing' });
  }

  let app;
  if (existing) {
    existing.set({ message: undefined, moveInDate: undefined, ...fields, status: 'pending', decidedAt: undefined });
    app = await existing.save();
  } else {
    app = await Application.create({ ...fields, listing: listing._id, applicant: req.user.id });
  }
  return res.status(201).json(app);
});

// Users: their own applications. Sellers: applications to their listings. Admin: all (?listing= filter).
router.get('/', async (req, res) => {
  const filter = {};
  if (req.user.role === 'user') {
    filter.applicant = req.user.id;
  } else if (req.user.role === 'seller') {
    filter.listing = { $in: await Listing.find({ seller: req.user.id }).distinct('_id') };
  } else if (typeof req.query.listing === 'string') {
    filter.listing = req.query.listing;
  }
  res.json(await Application.find(filter).populate(POPULATE).sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  const app = await Application.findById(req.params.id).populate(POPULATE);
  if (!app || !canView(req, app)) return notFound(res, 'Application');
  return res.json(app);
});

// Applicant edits message / moveInDate while pending.
router.patch('/:id', allow('user'), async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app || !isApplicant(req, app)) return notFound(res, 'Application');
  if (app.status !== 'pending') return res.status(409).json({ message: 'Only pending applications can be edited' });
  app.set(pick(req.body, FIELDS));
  await app.save();
  return res.json(app);
});

// Listing seller/admin: pending -> approved|rejected. Applicant: pending -> withdrawn.
router.patch('/:id/status', async (req, res) => {
  const status = req.body?.status;
  const app = await Application.findById(req.params.id).populate('listing', 'seller');
  if (!app || !canView(req, app)) return notFound(res, 'Application');

  const deciding = req.user.role === 'admin' || isListingSeller(req, app);
  const allowed = isApplicant(req, app) ? ['withdrawn'] : deciding ? ['approved', 'rejected'] : [];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${allowed.join(', ')}` });
  }
  if (app.status !== 'pending') {
    return res.status(409).json({ message: `Application is already ${app.status}` });
  }

  // Approving takes a bed; refuse if the listing is already full.
  if (status === 'approved') {
    const listing = await Listing.findOneAndUpdate(
      { _id: app.listing._id, availableBeds: { $gt: 0 } },
      { $inc: { availableBeds: -1 } },
      { new: true }
    );
    if (!listing) return res.status(409).json({ message: 'No beds are available on this listing' });
  }

  app.status = status;
  if (status !== 'withdrawn') app.decidedAt = new Date();
  await app.save();
  return res.json(app);
});

router.delete('/:id', allow('user', 'admin'), async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app || (req.user.role !== 'admin' && !isApplicant(req, app))) return notFound(res, 'Application');
  await app.deleteOne();
  return res.status(204).end();
});

module.exports = router;
