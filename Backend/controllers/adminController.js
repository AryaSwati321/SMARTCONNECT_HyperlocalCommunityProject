// controllers/adminController.js
const mongoose = require('mongoose');
const Provider = require('../models/Provider');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// Get all providers with filters for admin dashboard
exports.getAllProviders = async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query; // Increased limit to see more providers
    
    // Build filter
    const filter = {};
    if (status && status !== 'all' && ['pending', 'verified', 'blocked'].includes(status)) {
      filter.status = status;
    }

    console.log('Fetching providers with filter:', filter);

    const providers = await Provider.find(filter)
      .populate('userRef', 'name email phone')
      .populate('categories', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Provider.countDocuments(filter);

    console.log(`[Admin] Found ${providers.length} providers with status: ${status || 'all'}`);
    console.log('Providers list:', providers.map(p => ({
      id: p._id,
      businessName: p.businessName,
      user: p.userRef?.email,
      status: p.status
    })));

    return res.json({
      success: true,
      count: providers.length,
      total,
      data: providers
    });
  } catch (err) {
    console.error('adminController.getAllProviders error:', err);
    return res.status(500).json({ 
      success: false,
      msg: 'Server error fetching providers' 
    });
  }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalProviders,
      pendingProviders,
      verifiedProviders,
      blockedProviders,
      totalUsers,
      totalBookings,
      recentBookings
    ] = await Promise.all([
      Provider.countDocuments(),
      Provider.countDocuments({ status: 'pending' }),
      Provider.countDocuments({ status: 'verified' }),
      Provider.countDocuments({ status: 'blocked' }),
      User.countDocuments(),
      Booking.countDocuments(),
      Booking.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('userRef', 'name email')
        .populate('serviceRef', 'name')
        .populate('providerRef', 'businessName')
        .lean()
    ]);

    console.log(`[Admin] Dashboard stats - Total Providers: ${totalProviders}, Pending: ${pendingProviders}, Verified: ${verifiedProviders}, Blocked: ${blockedProviders}`);

    res.json({
      success: true,
      data: {
        providers: {
          total: totalProviders,
          pending: pendingProviders,
          verified: verifiedProviders,
          blocked: blockedProviders
        },
        users: totalUsers,
        bookings: totalBookings,
        recentBookings: recentBookings
      }
    });
  } catch (err) {
    console.error('adminController.getDashboardStats error:', err);
    res.status(500).json({ 
      success: false,
      msg: 'Server error fetching dashboard stats' 
    });
  }
};

// Update provider status
exports.updateProviderStatus = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { status } = req.body;

    if (!['pending', 'verified', 'blocked'].includes(status)) {
      return res.status(400).json({ 
        success: false,
        msg: 'Invalid status' 
      });
    }

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({ 
        success: false,
        msg: 'Invalid provider ID' 
      });
    }

    const provider = await Provider.findByIdAndUpdate(
      providerId,
      { status },
      { new: true }
    )
    .populate('userRef', 'name email')
    .populate('categories', 'name');

    if (!provider) {
      return res.status(404).json({ 
        success: false,
        msg: 'Provider not found' 
      });
    }

    console.log(`[Admin] Updated provider ${providerId} status to: ${status}`);

    res.json({
      success: true,
      msg: `Provider ${status} successfully`,
      data: provider
    });
  } catch (err) {
    console.error('adminController.updateProviderStatus error:', err);
    res.status(500).json({ 
      success: false,
      msg: 'Server error updating provider status' 
    });
  }
};

// Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const { status } = req.query;
    
    const filter = {};
    if (status && ['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('userRef', 'name email')
      .populate('serviceRef', 'name')
      .populate('providerRef', 'businessName')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: bookings
    });
  } catch (err) {
    console.error('adminController.getAllBookings error:', err);
    res.status(500).json({ 
      success: false,
      msg: 'Server error fetching bookings' 
    });
  }
};

// Update booking status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ 
        success: false,
        msg: 'Invalid status' 
      });
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ 
        success: false,
        msg: 'Invalid booking ID' 
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status },
      { new: true }
    )
    .populate('userRef', 'name email')
    .populate('serviceRef', 'name');

    if (!booking) {
      return res.status(404).json({ 
        success: false,
        msg: 'Booking not found' 
      });
    }

    res.json({
      success: true,
      msg: `Booking ${status} successfully`,
      data: booking
    });
  } catch (err) {
    console.error('adminController.updateBookingStatus error:', err);
    res.status(500).json({ 
      success: false,
      msg: 'Server error updating booking status' 
    });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('name email role createdAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: users
    });
  } catch (err) {
    console.error('adminController.getAllUsers error:', err);
    res.status(500).json({ 
      success: false,
      msg: 'Server error fetching users' 
    });
  }
};