const mongoose = require('mongoose');

// One trained (or prior) roommate-matching model. The newest document is the
// one in use; older ones are kept as a training history.
const matchModelSchema = new mongoose.Schema(
  {
    // 'learned': fitted to feedback and validated. 'prior': hand-set weights
    // (cold start, too little data, or the learned model lost on validation).
    source: { type: String, enum: ['prior', 'learned'], required: true },
    features: [String],
    bias: { type: Number, required: true },
    weights: { type: [Number], required: true },
    // Feedback documents in the database at training time (to skip retraining
    // on startup when nothing changed).
    feedbackCount: { type: Number, default: 0 },
    nSamples: { type: Number, default: 0 },
    nPositive: { type: Number, default: 0 },
    metrics: {
      holdoutSize: Number,
      holdoutAuc: Number,
      priorHoldoutAuc: Number,
      holdoutLogLoss: Number,
      priorHoldoutLogLoss: Number,
      trainAuc: Number,
    },
    note: { type: String, maxlength: 300 },
  },
  { timestamps: true }
);

matchModelSchema.index({ createdAt: -1 });

module.exports = mongoose.model('MatchModel', matchModelSchema);
