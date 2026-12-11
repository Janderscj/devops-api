import logger from '#config/logger.js';
import { jwttoken } from '#utils/jwt.js';
import { cookies } from '#utils/cookies.js';

// Reads the JWT from the "token" cookie (set at sign-in) or an "Authorization: Bearer <token>"
// header, verifies it, and puts the payload ({ id, email, role }) on req.user.
export const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  const bearer = header?.startsWith('Bearer ') ? header.slice(7) : null;
  const token = cookies.get(req, 'token') || bearer;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
  }

  try {
    req.user = jwttoken.verify(token);
    return next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired token' });
  }
};

// Allows only users whose role is in the list. Use after authenticate.
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (roles.includes(req.user?.role)) return next();

    logger.warn('Forbidden: role not allowed', {
      userId: req.user?.id,
      role: req.user?.role,
      path: req.originalUrl,
    });
    return res.status(403).json({ error: 'Forbidden', message: 'Insufficient permissions' });
  };

// Allows admins, or the user acting on their own record (/:id matches their id). Use after authenticate.
export const requireSelfOrAdmin = (req, res, next) => {
  if (req.user?.role === 'admin' || String(req.user?.id) === req.params.id) return next();

  return res.status(403).json({ error: 'Forbidden', message: 'Insufficient permissions' });
};
