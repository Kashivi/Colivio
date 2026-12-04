const mongoose = require('mongoose');

// Display strings already used by the technician/user dashboards.
const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
const CATEGORIES = ['plumbing', 'electrical', 'appliance', 'internet', 'cleaning', 'other'];

const maintenanceRequestSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
    issue: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES, default: 'other' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: STATUSES, default: 'Pending' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: Date,
  },
  { timestamps: true }
);

maintenanceRequestSchema.index({ status: 1, assignedTo: 1 });

maintenanceRequestSchema.statics.STATUSES = STATUSES;
maintenanceRequestSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model('MaintenanceRequest', maintenanceRequestSchema);
