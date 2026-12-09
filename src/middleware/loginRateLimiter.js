const rateLimit = require('express-rate-limit');
const AppError = require('../utils/AppError');

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,          // 15 minutes
  limit: 5,                           // 5 failed attempts per IP per window
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,       // only failed logins (status 400 and above) count
  handler: (req, res, next) =>
    next(new AppError('Too many login attempts. Please try again in 15 minutes.', 429)),
});

module.exports = { loginRateLimiter };