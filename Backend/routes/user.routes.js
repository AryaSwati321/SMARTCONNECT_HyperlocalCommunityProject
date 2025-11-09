// backend/routes/user.routes.js
const router = require('express').Router();
const { getMe, updateMe } = require('../controllers/user.controller');
const jwt = require('jsonwebtoken');

// simple auth middleware -> sets req.user.id
function verifyToken(req, res, next) {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    req.user = { id: payload.id, role: payload.role, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

router.get('/user/me', verifyToken, getMe);
router.put('/user/me', verifyToken, updateMe);

module.exports = router;
