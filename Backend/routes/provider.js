// routes/provider.js
const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');
const Provider = require('../models/Provider');
const ServiceCategory = require('../models/ServiceCategory'); // ensure this exists
const { verifyToken } = require('../middlewares/auth');

// Try both common controller filenames.
let ctrl;
try {
  ctrl = require('../controllers/provider.controller');       // provider.controller.js
} catch (e1) {
  try {
    ctrl = require('../controllers/providerController');      // providerController.js
  } catch (e2) {
    console.error(
      "[routes/provider] Can't find controller. Create one of:\n" +
      " - Backend/controllers/provider.controller.js\n" +
      " - Backend/controllers/providerController.js\n"
    );
    throw e2;
  }
}

// Resolve handler names (supports updateMe or upsertMe)
const updateMeHandler = ctrl.updateMe || ctrl.upsertMe;
if (!updateMeHandler) {
  throw new Error("[routes/provider] Controller missing update handler. Export 'updateMe' or 'upsertMe'.");
}

/* -------------------- existing endpoints -------------------- */

// GET /api/providers/me
router.get('/me', verifyToken, ctrl.getMe);

// PUT /api/providers/me  -> create (if missing) or update provider
router.put('/me', verifyToken, updateMeHandler);

// GET /api/providers/availability
router.get('/availability', verifyToken, ctrl.getAvailability);

// PUT /api/providers/availability
router.put('/availability', verifyToken, ctrl.updateAvailability);

/* -------------------- NEW: provider search -------------------- */
/**
 * GET /api/providers/search
 * Query:
 *  - service: category name (e.g., "Painting")  OR
 *  - categoryId: ServiceCategory _id
 *  - lat, lng: user location
 *  - radius: km (default: 5)
 *
 * Returns:
 *  {
 *    results: [{ id, name, distanceKm, rating }],
 *    count
 *  }
 */
router.get('/search', async (req, res) => {
  try {
    const { service, categoryId } = req.query;
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radiusKm = Number(req.query.radius || 5);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ message: 'lat and lng are required numbers' });
    }

    // Resolve categoryId from name if needed
    let categoryObjectId = null;
    if (categoryId && mongoose.isValidObjectId(categoryId)) {
      categoryObjectId = new mongoose.Types.ObjectId(categoryId);
    } else if (service && service.trim()) {
      const cat = await ServiceCategory.findOne({
        name: { $regex: new RegExp(`^${service.trim()}$`, 'i') },
      }).select('_id');
      if (cat) categoryObjectId = cat._id;
    }

    if (!categoryObjectId) {
      return res.status(400).json({ message: 'Provide a valid service name or categoryId' });
    }

    const agg = await Provider.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distanceMeters',
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: {
            status: 'verified',
            location: { $exists: true, $ne: null },
            coordinates: { $ne: [] },
            categories: categoryObjectId, // provider.categories contains the id
          },
        },
      },
      {
        $project: {
          businessName: 1,
          avgRating: { $ifNull: ['$avgRating', 0] },
          distanceMeters: 1,
        },
      },
      { $sort: { distanceMeters: 1 } },
      { $limit: 100 },
    ]);

    const results = agg.map((p) => ({
      id: p._id,
      name: p.businessName || 'Provider',
      rating: Number(p.avgRating || 0),
      distanceKm: Math.round((p.distanceMeters / 1000) * 10) / 10,
    }));

    return res.json({ results, count: results.length });
  } catch (err) {
    console.error('SEARCH ERROR:', err);
    return res.status(500).json({ message: 'Search failed' });
  }
});

// GET /api/providers/search?service=Painting&lat=18.52&lng=73.86&radius=5
router.get('/search', async (req, res) => {
  const service = (req.query.service || '').trim();
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radiusKm = Number(req.query.radius || 5);

  if (!service || Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ message: 'service, lat, lng required' });
  }

  // find category id by name (case-insensitive)
  const cat = await ServiceCategory.findOne({ name: new RegExp(`^${service}$`, 'i') }).select('_id');
  if (!cat) return res.json({ results: [], count: 0 });

  const results = await Provider.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [lng, lat] },
        distanceField: 'distanceMeters',
        maxDistance: radiusKm * 1000,
        spherical: true,
        query: { status: 'verified', categories: cat._id, location: { $exists: true } }
      }
    },
    { $project: { businessName: 1, avgRating: { $ifNull: ['$avgRating', 0] }, distanceMeters: 1 } },
    { $sort: { distanceMeters: 1 } },
    { $limit: 100 }
  ]);

  res.json({
    results: results.map(r => ({
      id: r._id,
      name: r.businessName || 'Provider',
      rating: Number(r.avgRating || 0),
      distanceKm: Math.round((r.distanceMeters / 1000) * 10) / 10
    })),
    count: results.length
  });
});


module.exports = router;
