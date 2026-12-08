const crypto = require('crypto');
const OtpCode = require('../models/OtpCode');
const { sendOTPEmail } = require('./email.service');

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

module.exports = {
    generateOTP,
    hashOTP,
    verifyOTP,
    createAndSendSignupOTP
};
