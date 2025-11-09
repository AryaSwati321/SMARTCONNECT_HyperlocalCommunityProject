const express = require('express');
const router = express.Router();
const ServiceCategory = require('../models/ServiceCategory');
const { verifyToken, isAdmin } = require('../middlewares/auth');




router.get('/', async (_req, res) => {
  const categories = await ServiceCategory.find().sort({ name: 1 });
  res.json({ categories });
});


// Add category
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, keywords = [] } = req.body;
    const cat = new ServiceCategory({ name, keywords });
    await cat.save();
    res.json({ msg: "Service category added", category: cat });
  } catch (err) {
    res.status(500).json({ msg: "Error adding category" });
  }
});

// Get all categories
router.get('/', verifyToken, isAdmin, async (req, res) => {
  const categories = await ServiceCategory.find().sort({ name: 1 });
  res.json(categories);
});

// Update category
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  const { name, keywords } = req.body;
  const updated = await ServiceCategory.findByIdAndUpdate(req.params.id, { name, keywords }, { new: true });
  res.json({ msg: "Updated", category: updated });
});

// Delete category
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  await ServiceCategory.findByIdAndDelete(req.params.id);
  res.json({ msg: "Deleted" });
});

module.exports = router;
