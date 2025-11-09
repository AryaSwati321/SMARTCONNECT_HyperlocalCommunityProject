// backend/routes/booking.js
const express = require('express');
const mongoose = require('mongoose');

const Booking = require('../models/Booking');
const ServiceCategory = require('../models/ServiceCategory'); // adjust if different path/name
const { verifyToken, optionalAuth } = require('../middlewares/auth'); // expect named exports

const router = express.Router();

/**
 * Helper: resolve category input (either ObjectId string or a name)
 */
async function resolveCategoryId(categoryInput) {
  if (!categoryInput) return null;
  if (typeof categoryInput === 'string' && mongoose.Types.ObjectId.isValid(categoryInput)) {
    return categoryInput;
  }
  if (typeof categoryInput === 'string') {
    const name = categoryInput.trim();
    let cat = await ServiceCategory.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (cat) return cat._id.toString();
    cat = await ServiceCategory.findOne({ keywords: { $in: [ new RegExp(`^${name}$`, 'i') ] } });
    if (cat) return cat._id.toString();
    cat = await ServiceCategory.findOne({ name: { $regex: name, $options: 'i' } });
    if (cat) return cat._id.toString();
  }
  return null;
}

/**
 * POST /api/bookings
 * Create open booking request (user)
 */
router.post('/', verifyToken, async (req, res) => {
  try {
    // only users create standard bookings
    if (!req.user || req.user.role !== 'user') {
      return res.status(403).json({ msg: 'Only users can create bookings' });
    }

    const { address, categoryId, lng, lat, notes } = req.body;
    const resolvedCategoryId = await resolveCategoryId(categoryId);
    if (categoryId && !resolvedCategoryId) {
      return res.status(400).json({ msg: 'Unknown category', category: categoryId });
    }

    const location = (lng !== undefined && lat !== undefined)
      ? { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] }
      : undefined;

    const booking = new Booking({
      user: req.user._id || req.user.id,
      category: resolvedCategoryId || null,
      address,
      location,
      notes: notes || '',
      status: 'requested',
      requestedAt: new Date(),
      history: [{ action: 'requested', by: req.user._id || req.user.id, byModel: 'User', note: 'User requested service', at: new Date() }]
    });

    await booking.save();

    // emit socket events (if socket instance attached)
    const io = req.app.get('io');
    const room = booking.category ? `category:${booking.category}` : 'openRequests';
    if (io) {
      io.to(room).emit('newOpenRequest', booking);
      io.to(String(req.user._id || req.user.id)).emit('bookingCreated', booking);
    }

    return res.json(booking);
  } catch (err) {
    console.error('create booking error', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

/**
 * Provider accepts booking (atomic) — only first will succeed
 * POST /api/bookings/:id/accept
 */
router.post('/:id/accept', verifyToken, async (req, res) => {
  try {
    // verify vendor role
    if (!req.user || req.user.role !== 'vendor') return res.status(403).json({ msg: 'Only providers can accept' });

    const bookingId = req.params.id;
    const providerId = req.user._id || req.user.id;
    const now = new Date();

    const updated = await Booking.findOneAndUpdate(
      { _id: bookingId, status: 'requested' },
      {
        $set: { status: 'accepted', assignedAt: now, assignedProvider: providerId },
        $push: { history: { action: 'accepted', by: providerId, byModel: 'Provider', at: now, note: 'Provider accepted' } }
      },
      { new: true }
    ).populate('user assignedProvider');

    if (!updated) {
      return res.status(409).json({ msg: 'Booking already taken or not available' });
    }

    const io = req.app.get('io');
    if (io) {
      if (updated.user && updated.user._id) io.to(String(updated.user._id)).emit('bookingAccepted', updated);
      io.to(String(providerId)).emit('bookingConfirmed', updated);
      const room = updated.category ? `category:${updated.category}` : 'openRequests';
      io.to(room).emit('bookingNoLongerAvailable', { bookingId: updated._id });
    }

    return res.json(updated);
  } catch (err) {
    console.error('accept error', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

/**
 * Provider rejects booking (keeps it open)
 * POST /api/bookings/:id/reject
 */
router.post('/:id/reject', verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'vendor') return res.status(403).json({ msg: 'Only providers can reject' });

    const bookingId = req.params.id;
    const providerId = req.user._id || req.user.id;
    const updated = await Booking.findByIdAndUpdate(
      bookingId,
      { $push: { history: { action: 'rejected', by: providerId, byModel: 'Provider', at: new Date(), note: req.body.note || 'Provider rejected' } } },
      { new: true }
    );

    const io = req.app.get('io');
    if (io) io.to(String(providerId)).emit('bookingRejected', updated);

    return res.json({ msg: 'Rejected' });
  } catch (err) {
    console.error('reject error', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

/**
 * Provider completes booking
 * POST /api/bookings/:id/complete
 */
router.post('/:id/complete', verifyToken, async (req, res) => {
  try {
    const bookingId = req.params.id;
    const providerId = req.user._id || req.user.id;

    const updated = await Booking.findOneAndUpdate(
      { _id: bookingId, assignedProvider: providerId, status: 'accepted' },
      { $set: { status: 'completed', completedAt: new Date() }, $push: { history: { action: 'completed', by: providerId, byModel: 'Provider', at: new Date(), note: 'Completed' } } },
      { new: true }
    );

    if (!updated) return res.status(400).json({ msg: 'Cannot complete' });

    const io = req.app.get('io');
    if (io) io.to(String(updated.user)).emit('bookingCompleted', updated);

    return res.json(updated);
  } catch (err) {
    console.error('complete error', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

/**
 * GET /api/bookings
 * List bookings for logged-in user or provider
 */
router.get('/', verifyToken, async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ msg: 'Not authenticated' });

    if (req.user.role === 'user') {
      const list = await Booking.find({ user: req.user._id || req.user.id }).populate('assignedProvider').sort({ requestedAt: -1 });
      return res.json(list);
    } else if (req.user.role === 'vendor') {
      const list = await Booking.find({ $or: [{ assignedProvider: req.user._id || req.user.id }, { 'history.by': req.user._id || req.user.id }] }).populate('user').sort({ requestedAt: -1 });
      return res.json(list);
    } else {
      return res.status(403).json({ msg: 'Invalid role' });
    }
  } catch (err) {
    console.error('list bookings error', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

/**
 * GET /api/bookings/:id
 * Get booking details
 */
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('user assignedProvider');
    return res.json(booking);
  } catch (err) {
    console.error('get booking error', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
