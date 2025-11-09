// models/Provider.js
const mongoose = require('mongoose');

const DaySchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    start: { type: String, default: '10:00' },
    end:   { type: String, default: '18:00' },
  },
  { _id: false }
);

const ProviderSchema = new mongoose.Schema(
  {
    userRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    businessName: { type: String, trim: true },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ServiceCategory' }],
    status: { type: String, enum: ['pending', 'verified', 'blocked'], default: 'pending', index: true },

    // GeoJSON location (optional until vendor sets it)
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: undefined,         // <-- avoid { type: 'Point' } with no coords
      },
      coordinates: {
        type: [Number],             // [lng, lat]
        default: undefined,
      },
    },

    availability: {
      mon: { type: DaySchema, default: () => ({ enabled: true,  start: '10:00', end: '18:00' }) },
      tue: { type: DaySchema, default: () => ({ enabled: true,  start: '10:00', end: '18:00' }) },
      wed: { type: DaySchema, default: () => ({ enabled: true,  start: '10:00', end: '18:00' }) },
      thu: { type: DaySchema, default: () => ({ enabled: true,  start: '10:00', end: '18:00' }) },
      fri: { type: DaySchema, default: () => ({ enabled: true,  start: '10:00', end: '18:00' }) },
      sat: { type: DaySchema, default: () => ({ enabled: true,  start: '10:00', end: '18:00' }) },
      sun: { type: DaySchema, default: () => ({ enabled: false, start: '10:00', end: '18:00' }) },
    },

    // optional rating field used for sorting/display
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
  },
  { timestamps: true }
);

ProviderSchema.index({ userRef: 1 }, { unique: true });
ProviderSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Provider', ProviderSchema);
