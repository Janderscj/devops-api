import aj from '../config/arcjet.js';
import logger from '../config/logger.js';

const securityMiddleware = async (req, res, next) => {
  try {
    if (req.path.startsWith('/docs') || req.path === '/health') return next();

    const decision = await aj.protect(req);

    if (decision.isDenied() && decision.reason.isBot()) {
      logger.warn('Bot request blocked.', {
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        path: req.path,
      });
      return res
        .status(403)
        .json({ error: 'Forbidden', message: 'Automated requests not allowed.' });
    }
    if (decision.isDenied() && decision.reason.isShield()) {
      logger.warn('Shield blocked request.', {
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        path: req.path,
      });
      return res.status(403).json({ error: 'Forbidden', message: 'Requests blocked by Shield.' });
    }
    if (decision.isDenied() && decision.reason.isRateLimit()) {
      logger.warn('Rate limit exceeded.', {
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        path: req.path,
      });
      return res.status(429).json({ error: 'Too Many Requests', message: 'Rate limit exceeded.' });
    }
    next();
  } catch (e) {
    console.error('Security middleware error:', e);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'something went wrong with sec middleware',
    });
  }
};

export default securityMiddleware;
