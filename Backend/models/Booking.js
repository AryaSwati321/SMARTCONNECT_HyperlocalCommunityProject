const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedProvider: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider' }, // the one who accepted
  status: { type: String, enum: ['requested','accepted','rejected','completed','cancelled'], default: 'requested' },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceCategory' },
  address: String,
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: undefined } // [lng, lat]
  },
  requestedAt: { type: Date, default: Date.now },
  assignedAt: Date,
  history: [{
    action: String, // 'requested','accepted','rejected','completed'
    by: { type: mongoose.Schema.Types.ObjectId, refPath: 'history.byModel' },
    byModel: String, // 'User' or 'Provider' or 'Admin'
    at: { type: Date, default: Date.now },
    note: String
  }],
  createdAt: { type: Date, default: Date.now },
  feedback: { rating: Number, comments: String }
});

module.exports = mongoose.model('Booking', BookingSchema);
