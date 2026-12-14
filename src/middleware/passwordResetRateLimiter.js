const rateLimit = require("express-rate-limit");
const AppError = require("../utils/AppError");

const forgotPasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(
      new AppError(
        "Too many password reset requests. Please try again in 15 minutes.",
        429
      )
    ),
});

const resetPasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(
      new AppError(
        "Too many password reset attempts. Please try again in 15 minutes.",
        429
      )
    ),
});

module.exports = { forgotPasswordRateLimiter, resetPasswordRateLimiter };
