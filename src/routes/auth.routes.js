const express = require("express");
const validate = require("../middleware/validate");
const AppError = require("../utils/AppError");
const authController = require("../controllers/auth.controller");
const {
  registerStudentSchema,
  registerTutorSchema,
} = require("../validators/auth.validator");

const router = express.Router();

// Placeholder 
const notImplemented = (req, res, next) =>
  next(new AppError(`Not implemented yet: ${req.method} ${req.originalUrl}`, 501));

// Registration
router.post("/register/student", validate(registerStudentSchema), authController.registerStudent);
router.post("/register/tutor", validate(registerTutorSchema), authController.registerTutor);

// Placeholder
router.post("/verify-email", notImplemented);
router.post("/resend-otp", notImplemented);

// Placeholder
router.post("/login", notImplemented);
router.post("/refresh", notImplemented);
router.post("/logout", notImplemented);

// Placeholder
router.post("/forgot-password", notImplemented);
router.post("/reset-password", notImplemented);

module.exports = router;