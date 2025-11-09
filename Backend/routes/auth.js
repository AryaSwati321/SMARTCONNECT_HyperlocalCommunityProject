// backend/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');

const router = express.Router();

/* ---------- File Upload Setup (for vendor certification) ---------- */
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

/* -------------------------------- REGISTER --------------------------------
 * Supports:
 * - User registration via JSON
 * - Vendor registration via multipart/form-data (with optional certification)
 * Optional fields lat/lng will be saved as GeoJSON { type: "Point", coordinates: [lng, lat] }
 * ------------------------------------------------------------------------- */
router.post('/register', upload.single('certification'), async (req, res) => {
  try {
    // Works for both JSON and multipart/form-data
    const {
      name,
      email,
      password,
      role = 'user',
      mobile,
      adhar,
      experience,
      address,
      workingArea,
      category,
      lat,
      lng,
    } = req.body || {};

    // Basic validation
    if (!name || !email || !password) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ msg: 'name, email and password are required' });
    }

    // Email uniqueness
    const existing = await User.findOne({ email });
    if (existing) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ msg: 'Email already registered' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Base user payload
    const userData = {
      name,
      email,
      passwordHash,
      role,
    };

    // ✅ GEO: only set location if BOTH lat & lng provided
    if (
      lat !== undefined &&
      lng !== undefined &&
      lat !== '' &&
      lng !== '' &&
      !Number.isNaN(Number(lat)) &&
      !Number.isNaN(Number(lng))
    ) {
      userData.location = {
        type: 'Point',
        coordinates: [Number(lng), Number(lat)], // [lng, lat]
      };
    }

    // Vendor extras (for multipart or JSON)
    if (role === 'vendor') {
      userData.mobile = mobile;
      userData.adhar = adhar;
      userData.experience = experience;
      userData.address = address;
      userData.workingArea = workingArea;
      userData.category = category;

      if (req.file) {
        userData.certification = req.file.filename;
      }
    }

    // Create user
    const user = await User.create(userData);

    return res.status(201).json({ msg: 'User created successfully', userId: user._id });
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    // Clean up uploaded file on error
    if (req.file) {
      try { fs.unlinkSync(req.file.path); } catch (_) {}
    }
    return res.status(500).json({ msg: 'Server error during register' });
  }
});

/* --------------------------------- LOGIN ----------------------------------
 * Expects: { email, password }
 * Selects passwordHash explicitly (schema has select: false)
 * ------------------------------------------------------------------------- */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ msg: 'email and password required' });
    }

    // IMPORTANT: include +passwordHash because the schema hides it by default
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET || 'devsecret',
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: { id: user._id, name: user.name, role: user.role },
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    return res.status(500).json({ msg: 'Server error during login' });
  }
});

module.exports = router;
