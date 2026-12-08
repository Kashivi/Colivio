const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ROLES = ['user', 'seller', 'technician', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'user' },
    // Set by an admin; suspended accounts cannot log in or use the API.
    suspended: { type: Boolean, default: false },
    skill: {
      type: String,
      trim: true,
      required: function () {
        return this.role === 'technician';
      },
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare entered password (requires the document to be loaded with +password)
userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

userSchema.statics.ROLES = ROLES;

module.exports = mongoose.model('User', userSchema);
