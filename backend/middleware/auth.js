const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies "Authorization: Bearer <token>" and sets req.user = { id, role }.
// The account is re-checked on every request, so deleted or suspended users are
// locked out immediately and role changes apply without a new login.
const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  const user = await User.findById(payload.id).select('role suspended').lean();
  if (!user) return res.status(401).json({ message: 'Account no longer exists' });
  if (user.suspended) return res.status(403).json({ message: 'This account has been suspended' });

  req.user = { id: String(user._id), role: user.role };
  return next();
};

// Use after protect: allow('admin'), allow('seller', 'admin'), ...
const allow = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  return next();
};

module.exports = { protect, allow };
