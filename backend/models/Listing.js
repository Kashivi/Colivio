const mongoose = require('mongoose');

const wholeNumber = { validator: Number.isInteger, message: '{PATH} must be a whole number' };

const listingSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    area: { type: String, trim: true, maxlength: 80 },
    address: { type: String, trim: true, maxlength: 200 },
    rent: { type: Number, required: true, min: 0 }, // per month
    deposit: { type: Number, min: 0 },
    roomType: { type: String, enum: ['private', 'shared', 'entire'], default: 'shared' },
    totalBeds: { type: Number, min: 1, default: 1, validate: wholeNumber },
    availableBeds: { type: Number, min: 0, default: 1, validate: wholeNumber },
    amenities: [{ type: String, trim: true, maxlength: 40 }],
    images: [{ type: String, trim: true, maxlength: 500 }],
    availableFrom: Date,
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

listingSchema.index({ status: 1, city: 1, rent: 1 });

listingSchema.pre('validate', function () {
  if (this.availableBeds > this.totalBeds) {
    this.invalidate('availableBeds', 'availableBeds cannot exceed totalBeds');
  }
});

module.exports = mongoose.model('Listing', listingSchema);
