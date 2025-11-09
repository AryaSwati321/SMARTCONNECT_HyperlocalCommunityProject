// controllers/providerController.js
const mongoose = require('mongoose');
const Provider = require('../models/Provider');
const ServiceCategory = require('../models/ServiceCategory');

// ---------- Helpers ----------
function ensureVendor(req, res) {
  if (!req.user) {
    res.status(401).json({ msg: 'Not authenticated' });
    return false;
  }
  if (req.user.role !== 'vendor') {
    res.status(403).json({ msg: 'Vendor only' });
    return false;
  }
  return true;
}

function toNumberOrNull(v) {
  if (v === '' || v === undefined || v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function inRange(lat, lng) {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const validTime = (t) => {
  const m = /^(\d{2}):(\d{2})$/.exec(t || '');
  if (!m) return false;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59;
};

function normalizeAvailability(input = {}) {
  const out = {};
  for (const d of DAY_KEYS) {
    const row = input[d] || {};
    const enabled = typeof row.enabled === 'boolean' ? row.enabled : false;
    const start = row.start || '10:00';
    const end   = row.end   || '18:00';

    if (enabled) {
      if (!validTime(start) || !validTime(end)) {
        throw new Error(`Invalid time format for ${d} (expected HH:MM 24h)`);
      }
      if (start >= end) {
        throw new Error(`Start must be before end for ${d}`);
      }
    }
    out[d] = { enabled, start, end };
  }
  return out;
}

// ---------- Controllers ----------
/** GET /api/providers/me */
exports.getMe = async (req, res) => {
  if (!ensureVendor(req, res)) return;
  try {
    const provider = await Provider.findOne({ userRef: req.user._id })
      .populate('categories', 'name')
      .lean();

    console.log('Found provider for user:', req.user._id, provider);

    return res.json(provider || {});
  } catch (err) {
    console.error('providers.getMe error', err);
    return res.status(500).json({ msg: 'Server error' });
  }
};

/**
 * PUT /api/providers/me
 * Create/Update (upsert) provider for current vendor
 */
exports.updateMe = async (req, res) => {
  if (!ensureVendor(req, res)) return;
  try {
    // Safety: vendor cannot change status
    if ('status' in req.body) delete req.body.status;

    const { businessName, categoryIds = [], lat, lng, clearLocation = false } = req.body;

    // Check if provider already exists for this user
    const existingProvider = await Provider.findOne({ userRef: req.user._id });
    console.log('Existing provider for user:', req.user._id, existingProvider);

    const updateData = {};
    if (typeof businessName === 'string') updateData.businessName = businessName.trim();

    // categories: accept valid ObjectIds and ensure they exist
    let cleaned = [];
    if (Array.isArray(categoryIds)) {
      cleaned = categoryIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
      if (cleaned.length) {
        const existing = await ServiceCategory.find({ _id: { $in: cleaned } })
          .select('_id')
          .lean();
        cleaned = existing.map((x) => x._id);
      }
    }
    updateData.categories = cleaned;

    // location
    if (!clearLocation) {
      const latNum = toNumberOrNull(lat);
      const lngNum = toNumberOrNull(lng);
      if (latNum !== null && lngNum !== null) {
        if (!inRange(latNum, lngNum)) {
          return res.status(400).json({ msg: 'Coordinates out of range' });
        }
        updateData.location = { type: 'Point', coordinates: [lngNum, latNum] };
      }
    } else if (clearLocation === true) {
      updateData.location = undefined;
    }

    let provider;
    
    if (existingProvider) {
      // Update existing provider - preserve existing status
      console.log('Updating existing provider:', existingProvider._id);
      provider = await Provider.findOneAndUpdate(
        { userRef: req.user._id },
        updateData,
        { new: true, runValidators: true }
      ).populate('categories', 'name');
    } else {
      // Create new provider - set status to 'pending'
      console.log('Creating new provider for user:', req.user._id);
      const newProviderData = {
        userRef: req.user._id,
        status: 'pending',
        ...updateData
      };
      
      provider = await Provider.create(newProviderData);
      provider = await Provider.findById(provider._id).populate('categories', 'name');
    }

    console.log('Saved provider:', provider);

    return res.json({ 
      success: true,
      msg: 'Profile saved', 
      provider 
    });
  } catch (err) {
    console.error('providers.updateMe error', err);
    
    // Handle duplicate key error (unique constraint on userRef)
    if (err.code === 11000) {
      return res.status(400).json({ 
        success: false,
        msg: 'A provider profile already exists for this user' 
      });
    }
    
    return res.status(500).json({ 
      success: false,
      msg: 'Server error' 
    });
  }
};

/** GET /api/providers/availability */
exports.getAvailability = async (req, res) => {
  if (!ensureVendor(req, res)) return;
  try {
    const doc = await Provider.findOne(
      { userRef: req.user._id },
      { availability: 1, _id: 0 }
    ).lean();

    return res.json(doc?.availability || {});
  } catch (err) {
    console.error('providers.getAvailability error', err);
    return res.status(500).json({ msg: 'Server error' });
  }
};

/** PUT /api/providers/availability */
exports.updateAvailability = async (req, res) => {
  if (!ensureVendor(req, res)) return;
  try {
    const normalized = normalizeAvailability(req.body || {});
    
    // Check if provider exists
    const existingProvider = await Provider.findOne({ userRef: req.user._id });
    
    let provider;
    
    if (existingProvider) {
      // Update existing provider
      provider = await Provider.findOneAndUpdate(
        { userRef: req.user._id },
        { $set: { availability: normalized } },
        { new: true }
      ).select('availability');
    } else {
      // Create new provider with pending status
      provider = await Provider.create({
        userRef: req.user._id,
        status: 'pending',
        availability: normalized
      });
    }

    return res.json({ 
      success: true,
      msg: 'Availability saved', 
      availability: provider.availability 
    });
  } catch (err) {
    const msg = err?.message || '';
    const isValidation = msg.includes('Invalid') || msg.includes('before end');
    console.error('providers.updateAvailability error', err);
    return res.status(isValidation ? 400 : 500).json({ 
      success: false,
      msg: isValidation ? msg : 'Server error' 
    });
  }
};

// Optional alias if your routes still call upsertMe
exports.upsertMe = exports.updateMe;