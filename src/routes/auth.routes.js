const express = require("express");
const validate = require("../middleware/validate");
const AppError = require("../utils/AppError");
const authController = require("../controllers/auth.controller");
const { registerRateLimiter } = require("../middleware/registerRateLimiter");
const otpController = require("../controllers/otp.controller");
const sessionController = require("../controllers/session.controller");
const { refreshSchema, logoutSchema } = require("../validators/session.validator");
const authenticate = require("../middleware/authenticate");
const {
  registerStudentSchema,
  registerTutorSchema,
} = require("../validators/auth.validator");

const router = express.Router();

// Placeholder 
const notImplemented = (req, res, next) =>
  next(new AppError(`Not implemented yet: ${req.method} ${req.originalUrl}`, 501));

// Registration
router.post("/register/student", registerRateLimiter, validate(registerStudentSchema), authController.registerStudent);
router.post("/register/tutor", registerRateLimiter, validate(registerTutorSchema), authController.registerTutor);

// OTP Verification
router.post("/verify-email", otpController.verifyOTPCode);
router.post("/resend-otp", otpController.resendOTP);

// Placeholder - Login
router.post("/login", notImplemented);
router.post("/refresh", validate(refreshSchema), sessionController.refresh);
router.post("/logout", authenticate, validate(logoutSchema), sessionController.logout);

// Placeholder - Forgot Password
router.post("/forgot-password", notImplemented);
router.post("/reset-password", notImplemented);

module.exports = router;
