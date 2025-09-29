// src/middleware/auth.js
const jwt = require('jsonwebtoken');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const ALGS = ['HS256']; // adjust to match tokens

exports.requireAuth = (roles = []) => (req, res, next) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });

  try {
    const payload = jwt.verify(token, ACCESS_SECRET, { algorithms: ALGS });
    if (roles.length && !payload.roles?.some(r => roles.includes(r))) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    req.user = payload; // contains sub, email, roles
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
