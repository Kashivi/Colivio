const express = require('express');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const Listing = require('../models/Listing');
const { protect, allow } = require('../middleware/auth');
const { accept, reject, resolve } = require('../controllers/technicianController');
const { pick, notFound, sameId, queryString } = require('../utils/http');

const router = express.Router();
router.use(protect);

const FIELDS = ['issue', 'description', 'category', 'priority'];
const POPULATE = [
  { path: 'requester', select: 'name' },
  { path: 'assignedTo', select: 'name skill' },
  { path: 'listing', select: 'title city area seller' },
];

const isRequester = (req, r) => sameId(r.requester, req.user.id);

const canView = (req, r) => {
  switch (req.user.role) {
    case 'admin':
      return true;
    case 'user':
      return isRequester(req, r);
    case 'technician':
      return sameId(r.assignedTo, req.user.id) || (r.status === 'Pending' && !r.assignedTo);
    case 'seller':
      return Boolean(r.listing) && sameId(r.listing.seller, req.user.id);
    default:
      return false;
  }
};

router.post('/', allow('user'), async (req, res) => {
  const listingId = req.body?.listing;
  if (listingId && !(await Listing.exists({ _id: listingId }))) return notFound(res, 'Listing');
  const request = await MaintenanceRequest.create({
    ...pick(req.body, FIELDS),
    ...(listingId ? { listing: listingId } : {}),
    requester: req.user.id,
  });
  return res.status(201).json(request);
});

// Users: own requests. Technicians: open pending + assigned to them.
// Sellers: requests on their listings. Admin: all. Optional ?status=.
router.get('/', async (req, res) => {
  let filter;
  switch (req.user.role) {
    case 'user':
      filter = { requester: req.user.id };
      break;
    case 'technician':
      filter = { $or: [{ status: 'Pending', assignedTo: null }, { assignedTo: req.user.id }] };
      break;
    case 'seller':
      filter = { listing: { $in: await Listing.find({ seller: req.user.id }).distinct('_id') } };
      break;
    default:
      filter = {};
  }

  const status = queryString(req.query.status);
  if (status) {
    if (!MaintenanceRequest.STATUSES.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${MaintenanceRequest.STATUSES.join(', ')}` });
    }
    filter = { $and: [filter, { status }] };
  }

  return res.json(await MaintenanceRequest.find(filter).populate(POPULATE).sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  const request = await MaintenanceRequest.findById(req.params.id).populate(POPULATE);
  if (!request || !canView(req, request)) return notFound(res, 'Request');
  return res.json(request);
});

// Requester edits while still pending.
router.patch('/:id', allow('user'), async (req, res) => {
  const request = await MaintenanceRequest.findById(req.params.id);
  if (!request || !isRequester(req, request)) return notFound(res, 'Request');
  if (request.status !== 'Pending') return res.status(409).json({ message: 'Only pending requests can be edited' });
  request.set(pick(req.body, FIELDS));
  await request.save();
  return res.json(request);
});

// Requester can withdraw while pending; admin can always delete.
router.delete('/:id', allow('user', 'admin'), async (req, res) => {
  const request = await MaintenanceRequest.findById(req.params.id);
  if (!request || (req.user.role !== 'admin' && !isRequester(req, request))) return notFound(res, 'Request');
  if (req.user.role !== 'admin' && request.status !== 'Pending') {
    return res.status(409).json({ message: 'Only pending requests can be deleted' });
  }
  await request.deleteOne();
  return res.status(204).end();
});

// Technician workflow
router.patch('/:id/accept', allow('technician'), accept);
router.patch('/:id/reject', allow('technician', 'admin'), reject);
router.patch('/:id/resolve', allow('technician', 'admin'), resolve);

module.exports = router;
