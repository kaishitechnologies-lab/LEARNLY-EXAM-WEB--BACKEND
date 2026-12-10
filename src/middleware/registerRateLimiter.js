const rateLimit = require("express-rate-limit");
const AppError = require("../utils/AppError");

const registerRateLimiter = rateLimit({
    windowMs: 6 * 60 * 60 * 1000, // 6 hr
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipFailedRequests: true,
    handler: (req, res, next) =>
        next(new AppError("Too many accounts created from this network. Please try again later.", 429)),
});

module.exports = { registerRateLimiter };