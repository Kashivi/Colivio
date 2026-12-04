const mongoose = require('mongoose');

const STATUSES = ['pending', 'approved', 'rejected', 'withdrawn'];

// A user's application to a listing.
const applicationSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    message: { type: String, trim: true, maxlength: 1000 },
    moveInDate: Date,
    status: { type: String, enum: STATUSES, default: 'pending' },
    decidedAt: Date,
  },
  { timestamps: true }
);

applicationSchema.index({ listing: 1, applicant: 1 }, { unique: true });

applicationSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('Application', applicationSchema);
