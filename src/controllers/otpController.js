
const OtpCode = require('../models/OtpCode');
const User = require('../models/User');

const {
    generateOTP,
    hashOTP,
    verifyOTP
} = require('../services/otpService');

const { sendOTPEmail } = require('../services/emailService');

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

        if (user.isVerified) {
            const error = new Error('Account is already verified');
            error.statusCode = 400;
            throw error;
        }

        const otp = generateOTP();
        const codeHash = hashOTP(otp);

        await OtpCode.deleteMany({
            userId: user._id,
            purpose: 'signup'
        });

        // OTP expires after 5 minutes
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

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

        res.status(200).json({
            success: true,
            message: 'OTP sent successfully',
            expiresIn: 300
        });

    } catch (error) {
        next(error);
    }
};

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

        if (user.isVerified) {
            const error = new Error('Account is already verified');
            error.statusCode = 400;
            throw error;
        }

        const otpRecord = await OtpCode.findOne({
            userId: user._id,
            purpose: 'signup',
            expiresAt: { $gt: new Date() }
        });

        if (!otpRecord) {
            const error = new Error('OTP is invalid or expired');
            error.statusCode = 400;
            throw error;
        }

        const isValidOTP = verifyOTP(otp, otpRecord.codeHash);

        if (!isValidOTP) {
            const error = new Error('Incorrect OTP');
            error.statusCode = 400;
            throw error;
        }

        user.isVerified = true;
        await user.save();

        await OtpCode.deleteMany({
            userId: user._id,
            purpose: 'signup'
        });

        res.status(200).json({
            success: true,
            message: 'Account verified successfully'
        });

    } catch (error) {
        next(error);
    }
};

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

        if (user.isVerified) {
            const error = new Error('Account is already verified');
            error.statusCode = 400;
            throw error;
        }

        const existingOTP = await OtpCode.findOne({
            userId: user._id,
            purpose: 'signup'
        }).sort({ createdAt: -1 });

        if (existingOTP) {
            const timeSinceLastOTP = Date.now() - existingOTP.createdAt.getTime();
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

        await OtpCode.deleteMany({
            userId: user._id,
            purpose: 'signup'
        });

        // OTP expires after 5 minutes
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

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

        res.status(200).json({
            success: true,
            message: 'OTP resent successfully',
            expiresIn: 300
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    sendOTP,
    verifyOTPCode,
    resendOTP
};
