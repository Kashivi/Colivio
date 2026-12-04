const mongoose = require('mongoose');

// A user's reaction to a suggested roommate; used to evaluate/tune matching.
const matchFeedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    matchedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    liked: { type: Boolean, required: true },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      validate: { validator: Number.isInteger, message: 'rating must be a whole number' },
    },
    comment: { type: String, trim: true, maxlength: 500 },
    // Compatibility score (0-100) the user was shown, recorded at creation.
    scoreShown: { type: Number, min: 0, max: 100 },
  },
  { timestamps: true }
);

matchFeedbackSchema.index({ user: 1, matchedUser: 1 }, { unique: true });

module.exports = mongoose.model('MatchFeedback', matchFeedbackSchema);
