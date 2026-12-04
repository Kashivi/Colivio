const mongoose = require('mongoose');

const DIETS = ['vegetarian', 'non-vegetarian', 'eggetarian', 'vegan', 'jain', 'other'];
const WORK_MODES = ['office', 'remote', 'hybrid', 'student'];

// Integer survey answer on a 1-5 scale.
const likert = {
  type: Number,
  required: true,
  min: 1,
  max: 5,
  validate: { validator: Number.isInteger, message: '{PATH} must be a whole number' },
};

// Roommate survey; one per user (role "user").
const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    area: { type: String, trim: true, maxlength: 80 },
    budgetMin: { type: Number, required: true, min: 0 },
    budgetMax: { type: Number, required: true, min: 0 },
    // 0 = early bird ... 1 = night owl
    sleepSchedule: { type: Number, required: true, min: 0, max: 1 },
    cleanliness: likert,
    noiseTolerance: likert,
    guestsFrequency: likert,
    smokes: { type: Boolean, required: true },
    okWithSmoker: { type: Boolean, required: true },
    diet: { type: String, enum: DIETS },
    workMode: { type: String, enum: WORK_MODES },
    interests: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 40 }],
      validate: { validator: (v) => v.length <= 20, message: 'At most 20 interests' },
    },
    bio: { type: String, trim: true, maxlength: 1000 },
    // Computed server-side from bio for matching; never accepted from clients.
    bioEmbedding: { type: [Number], select: false, default: undefined },
  },
  { timestamps: true }
);

profileSchema.index({ city: 1 });

profileSchema.pre('validate', function () {
  if (this.budgetMin != null && this.budgetMax != null && this.budgetMax < this.budgetMin) {
    this.invalidate('budgetMax', 'budgetMax must be greater than or equal to budgetMin');
  }
});

// An embedding of an old bio is stale: drop it so it gets recomputed.
profileSchema.pre('save', function () {
  if (this.isModified('bio') && !this.isModified('bioEmbedding')) {
    this.bioEmbedding = undefined;
  }
});

profileSchema.statics.DIETS = DIETS;
profileSchema.statics.WORK_MODES = WORK_MODES;

module.exports = mongoose.model('Profile', profileSchema);
