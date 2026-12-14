const passwordService = require("../services/password.service");

// POST /api/auth/forgot-password
async function forgotPassword(req, res) {
  await passwordService.requestPasswordReset(req.body.email);

  res.status(200).json({
    success: true,
    message: "If an account exists with this email, a recovery code has been sent.",
  });
}

// POST /api/auth/reset-password
async function resetPassword(req, res) {
  await passwordService.resetPassword(req.body);

  res.status(200).json({
    success: true,
    message: "Password has been reset successfully. Please log in with your new password.",
  });
}

module.exports = { forgotPassword, resetPassword };
