const bcrypt = require("bcrypt");
const User = require("../models/User");
const OtpCode = require("../models/OtpCode");
const AppError = require("../utils/AppError");
const {
  verifyOTP,
  createAndSendPasswordResetOTP,
} = require("./otp.service");
const { revokeAllSessions } = require("./session.service");

const SALT_ROUNDS = 12;
const MAX_OTP_ATTEMPTS = 5;

//  Request a password reset OTP
async function requestPasswordReset(email) {
  const user = await User.findOne({ email });
  if (!user) return;

  await createAndSendPasswordResetOTP(user);
}

// Verify recovery OTP, update password, and revoke all active sessions
async function resetPassword({ email, otp, newPassword }) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError("Invalid or expired recovery code", 400);
  }

  const otpRecord = await OtpCode.findOne({
    userId: user._id,
    purpose: "reset_password",
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw new AppError("Invalid or expired recovery code", 400);
  }

  // Expired OTP
  if (otpRecord.expiresAt <= new Date()) {
    await OtpCode.deleteOne({ _id: otpRecord._id });
    throw new AppError("Recovery code has expired. Please request a new one.", 400);
  }

  // Already exceeded max wrong attempts
  if ((otpRecord.attempts || 0) >= MAX_OTP_ATTEMPTS) {
    await OtpCode.deleteOne({ _id: otpRecord._id });
    throw new AppError("Too many invalid attempts. Please request a new recovery code.", 429);
  }

  // Wrong OTP  increment attempts and invalidate on 5th failure
  if (!verifyOTP(otp, otpRecord.codeHash)) {
    const updated = await OtpCode.findOneAndUpdate(
      { _id: otpRecord._id },
      { $inc: { attempts: 1 } },
      { new: true }
    );

    if (updated && updated.attempts >= MAX_OTP_ATTEMPTS) {
      await OtpCode.deleteOne({ _id: otpRecord._id });
      throw new AppError("Too many invalid attempts. Please request a new recovery code.", 429);
    }

    throw new AppError("Invalid or expired recovery code", 400);
  }

  // Atomically consume the OTP
  const consumed = await OtpCode.findOneAndDelete({
    _id: otpRecord._id,
    codeHash: otpRecord.codeHash,
  });
  if (!consumed) {
    throw new AppError("Invalid or expired recovery code", 400);
  }

  // Update password with bcrypt (12 rounds)
  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await User.updateOne({ _id: user._id }, { passwordHash });

  // Clean up any stray reset OTPs and invalidate every active session
  await OtpCode.deleteMany({ userId: user._id, purpose: "reset_password" });
  await revokeAllSessions(user._id);
}

module.exports = { requestPasswordReset, resetPassword };
