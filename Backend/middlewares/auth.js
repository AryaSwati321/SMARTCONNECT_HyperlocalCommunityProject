const jwt = require('jsonwebtoken');
const User = require('../models/User'); // adjust path
const JWT_SECRET = process.env.JWT_SECRET || 'replace_with_real_secret';

async function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ msg: 'No token' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // optionally load user from DB for roles / latest data
    const user = await User.findById(payload.id).select('-password').lean();
    req.user = user || { _id: payload.id, role: payload.role };
    next();
  } catch (err) {
    return res.status(401).json({ msg: 'Invalid token' });
  }
}

// optionalAuth: if token present, attach req.user; else continue as unauthenticated
async function optionalAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return next();
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.id).select('-password').lean();
    req.user = user || { _id: payload.id, role: payload.role };
  } catch (err) {
    // ignore invalid token -> treat as unauthenticated
    req.user = null;
  }
  next();
}

function isAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ msg: 'Forbidden: admin only' });
  next();
}

module.exports = { verifyToken, optionalAuth, isAdmin };
