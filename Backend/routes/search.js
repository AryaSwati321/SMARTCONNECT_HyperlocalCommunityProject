const express = require('express');
const Provider = require('../models/Provider');
const ServiceCategory = require('../models/ServiceCategory');
const router = express.Router();

// Example: /api/search?q=fan&lat=18.52&lng=73.86&radius=5000
router.get('/', async (req,res)=>{
  const { q, lat, lng, radius=5000 } = req.query;

  // Find category match
  let matchedCategory = null;
  if(q){
    matchedCategory = await ServiceCategory.findOne({ keywords: { $in: q.toLowerCase().split(" ") } });
  }

  // Provider query
  let query = { status:'verified' };
  if(matchedCategory){
    query['services.name'] = matchedCategory.name;
  }

  // If location given, use geo
  if(lat && lng){
    const providers = await Provider.find({
      ...query,
      location: {
        $nearSphere: {
          $geometry: { type:"Point", coordinates:[parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(radius)
        }
      }
    });
    return res.json({ providers, matchedCategory: matchedCategory?.name || null });
  }

  const providers = await Provider.find(query).limit(20);
  res.json({ providers, matchedCategory: matchedCategory?.name || null });
});

module.exports = router;
