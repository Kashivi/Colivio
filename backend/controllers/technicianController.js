// Technician actions on maintenance requests. Mounted under /api/maintenance
// (see routes/maintenanceRoutes.js), behind protect + allow(...).
const MaintenanceRequest = require('../models/MaintenanceRequest');
const { notFound } = require('../utils/http');

// Atomically apply `update` if the request still matches `condition`;
// otherwise answer 404 (doesn't exist) or 409 (wrong state / not yours).
const transition = async (req, res, condition, update, conflictMessage) => {
  const updated = await MaintenanceRequest.findOneAndUpdate(
    { _id: req.params.id, ...condition },
    update,
    { new: true, runValidators: true }
  );
  if (updated) return res.json(updated);
  if (!(await MaintenanceRequest.exists({ _id: req.params.id }))) return notFound(res, 'Request');
  return res.status(409).json({ message: conflictMessage });
};

// Technician takes an unassigned pending request.
exports.accept = (req, res) =>
  transition(
    req, res,
    { status: 'Pending', assignedTo: null },
    { status: 'In Progress', assignedTo: req.user.id },
    'Only unassigned pending requests can be accepted'
  );

// Technician/admin declines a pending request.
exports.reject = (req, res) =>
  transition(
    req, res,
    { status: 'Pending' },
    { status: 'Rejected' },
    'Only pending requests can be rejected'
  );

// The assigned technician (or an admin) marks an in-progress request resolved.
exports.resolve = (req, res) =>
  transition(
    req, res,
    req.user.role === 'admin' ? { status: 'In Progress' } : { status: 'In Progress', assignedTo: req.user.id },
    { status: 'Resolved', resolvedAt: new Date() },
    'Only in-progress requests assigned to you can be resolved'
  );
