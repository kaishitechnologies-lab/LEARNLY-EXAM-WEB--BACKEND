const crypto = require('crypto');
const OtpCode = require('../models/OtpCode');
const { sendOTPEmail, sendPasswordResetEmail } = require('./email.service');

const PASSWORD_RESET_OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const PASSWORD_RESET_COOLDOWN_MS = 60 * 1000;     // 60 seconds

// Generate a 6-digit OTP
const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP before storing in database
const hashOTP = (otp) => {
    return crypto
        .createHash('sha256')
        .update(otp)
        .digest('hex');
};

// Verify OTP
const verifyOTP = (otp, hashedOTP) => {
    return hashOTP(otp) === hashedOTP;
};

// Create and send signup OTP
const createAndSendSignupOTP = async (user) => {
    const otp = generateOTP();
    const codeHash = hashOTP(otp);

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Remove previous signup OTPs
    await OtpCode.deleteMany({
        userId: user._id,
        purpose: 'signup'
    });

    // Save OTP hash in database
    const otpRecord = await OtpCode.create({
        userId: user._id,
        email: user.email,
        codeHash,
        purpose: 'signup',
        expiresAt
    });

    try {
        // Send actual OTP to user's email
        await sendOTPEmail(user.email, otp);
    } catch (error) {
        // Remove OTP record if email sending fails
        await OtpCode.deleteOne({ _id: otpRecord._id });
        throw error;
    }
};

// Create and send password reset OTP (with 60s per-user resend cooldown)
const createAndSendPasswordResetOTP = async (user) => {
    const existingOTP = await OtpCode.findOne({
        userId: user._id,
        purpose: 'reset_password'
    }).sort({ createdAt: -1 });

    if (existingOTP && existingOTP.createdAt) {
        const elapsed = Date.now() - existingOTP.createdAt.getTime();
        if (elapsed < PASSWORD_RESET_COOLDOWN_MS) {
            return {
                sent: false,
                reason: 'cooldown',
                remainingSeconds: Math.ceil((PASSWORD_RESET_COOLDOWN_MS - elapsed) / 1000)
            };
        }
    }

    const otp = generateOTP();
    const codeHash = hashOTP(otp);
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_OTP_TTL_MS);

    // Replace any previous password-reset OTPs for this user
    await OtpCode.deleteMany({
        userId: user._id,
        purpose: 'reset_password'
    });

    const otpRecord = await OtpCode.create({
        userId: user._id,
        email: user.email,
        codeHash,
        purpose: 'reset_password',
        expiresAt,
        attempts: 0
    });

    try {
        await sendPasswordResetEmail(user.email, otp);
    } catch (error) {
        await OtpCode.deleteOne({ _id: otpRecord._id });
        throw error;
    }

    return { sent: true };
};

module.exports = {
    generateOTP,
    hashOTP,
    verifyOTP,
    createAndSendSignupOTP,
    createAndSendPasswordResetOTP
};
