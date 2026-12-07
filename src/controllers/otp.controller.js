
const OtpCode = require('../models/OtpCode');
const User = require('../models/User');

const {
    generateOTP,
    hashOTP,
    verifyOTP
} = require('../services/otp.service');

const { sendOTPEmail } = require('../services/email.service');

// Generate OTP expiry date (5 minutes)
const getOTPExpiry = () => {
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    if (isNaN(expiresAt.getTime())) {
        throw new Error('Invalid OTP expiry date');
    }

    console.log('OTP expiresAt:', expiresAt.toISOString());

    return expiresAt;
};

// Send OTP
const sendOTP = async (req, res, next) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            const error = new Error('User ID is required');
            error.statusCode = 400;
            throw error;
        }

        const user = await User.findById(userId);

        if (!user) {
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        if (user.isVerified === true) {
            const error = new Error('Account is already verified');
            error.statusCode = 400;
            throw error;
        }

        const otp = generateOTP();
        const codeHash = hashOTP(otp);
        const expiresAt = getOTPExpiry();

        await OtpCode.deleteMany({
            userId: user._id,
            purpose: 'signup'
        });

        const otpRecord = await OtpCode.create({
            userId: user._id,
            email: user.email,
            codeHash,
            purpose: 'signup',
            expiresAt
        });

        try {
            await sendOTPEmail(user.email, otp);
        } catch (emailError) {
            await OtpCode.deleteOne({ _id: otpRecord._id });
            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: 'OTP sent successfully',
            expiresIn: 300
        });

    } catch (error) {
        console.error('Send OTP Error:', error);
        next(error);
    }
};

// Verify OTP
const verifyOTPCode = async (req, res, next) => {
    try {
        const { userId, otp } = req.body;

        if (!userId || !otp) {
            const error = new Error('User ID and OTP are required');
            error.statusCode = 400;
            throw error;
        }

        if (!/^\d{6}$/.test(otp)) {
            const error = new Error('OTP must be a 6-digit number');
            error.statusCode = 400;
            throw error;
        }

        const user = await User.findById(userId);

        if (!user) {
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        if (user.isVerified === true) {
            const error = new Error('Account is already verified');
            error.statusCode = 400;
            throw error;
        }

        // Find latest signup OTP
        const otpRecord = await OtpCode.findOne({
            userId: user._id,
            purpose: 'signup'
        }).sort({ createdAt: -1 });

        if (!otpRecord) {
            const error = new Error('OTP record not found');
            error.statusCode = 400;
            throw error;
        }

        // Validate expiry date
        const isValidDate =
            otpRecord.expiresAt instanceof Date &&
            !isNaN(otpRecord.expiresAt.getTime());

        if (!isValidDate) {
            const error = new Error('OTP expiry date is invalid');
            error.statusCode = 400;
            throw error;
        }

        // Check OTP expiry using server time
        const currentTime = new Date();
        const expiryTime = otpRecord.expiresAt;
        const isExpired =
            expiryTime.getTime() <= currentTime.getTime();

        console.log('========== OTP EXPIRY DEBUG ==========');
        console.log('Current server time:', currentTime.toISOString());
        console.log('OTP expiry time:', expiryTime.toISOString());
        console.log('Is OTP expired:', isExpired);
        console.log('======================================');

        if (isExpired) {
            const error = new Error('OTP is invalid or expired');
            error.statusCode = 400;
            throw error;
        }

        // Verify OTP hash
        const isValidOTP = verifyOTP(otp, otpRecord.codeHash);

        if (!isValidOTP) {
            const error = new Error('Incorrect OTP');
            error.statusCode = 400;
            throw error;
        }

        // Mark user as verified
        user.isVerified = true;
        await user.save();

        console.log('Verified status after save:', user.isVerified);

        // Delete used OTP
        await OtpCode.deleteMany({
            userId: user._id,
            purpose: 'signup'
        });

        return res.status(200).json({
            success: true,
            message: 'Account verified successfully'
        });

    } catch (error) {
        console.error('Verify OTP Error:', error);
        next(error);
    }
};

// Resend OTP
const resendOTP = async (req, res, next) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            const error = new Error('User ID is required');
            error.statusCode = 400;
            throw error;
        }

        const user = await User.findById(userId);

        if (!user) {
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        if (user.isVerified === true) {
            const error = new Error('Account is already verified');
            error.statusCode = 400;
            throw error;
        }

        // Check resend cooldown (60 seconds)
        const existingOTP = await OtpCode.findOne({
            userId: user._id,
            purpose: 'signup'
        }).sort({ createdAt: -1 });

        if (existingOTP) {
            const timeSinceLastOTP =
                Date.now() - existingOTP.createdAt.getTime();

            const cooldown = 60 * 1000;

            if (timeSinceLastOTP < cooldown) {
                const remainingSeconds = Math.ceil(
                    (cooldown - timeSinceLastOTP) / 1000
                );

                const error = new Error(
                    `Please wait ${remainingSeconds} seconds before requesting another OTP`
                );

                error.statusCode = 429;
                throw error;
            }
        }

        const otp = generateOTP();
        const codeHash = hashOTP(otp);
        const expiresAt = getOTPExpiry();

        await OtpCode.deleteMany({
            userId: user._id,
            purpose: 'signup'
        });

        const otpRecord = await OtpCode.create({
            userId: user._id,
            email: user.email,
            codeHash,
            purpose: 'signup',
            expiresAt
        });

        try {
            await sendOTPEmail(user.email, otp);
        } catch (emailError) {
            await OtpCode.deleteOne({ _id: otpRecord._id });
            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: 'OTP resent successfully',
            expiresIn: 300
        });

    } catch (error) {
        console.error('Resend OTP Error:', error);
        next(error);
    }
};

module.exports = {
    sendOTP,
    verifyOTPCode,
    resendOTP
};
