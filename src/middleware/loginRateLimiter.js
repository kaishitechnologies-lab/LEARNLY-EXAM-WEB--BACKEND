const rateLimit = require('express-rate-limit');
const AppError = require('../utils/AppError');

const loginRateLimiter = rateLimit({
  windowMs: 6 * 60 * 60 * 1000, // 6 hours
  limit: 4,                      // 4 failed attempts
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (req, res, next) =>
    next(new AppError(
      'Too many login attempts. Please try again in 6 hours.',
      429
    )),
});

module.exports = { loginRateLimiter };