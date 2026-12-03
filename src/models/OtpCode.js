const mongoose = require('mongoose');

const otpCodeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    email: {
        type: String,
        required: true
    },

    codeHash: {
        type: String,
        required: true
    },

    purpose: {
        type: String,
        enum: ['signup', 'reset_password'],
        required: true
    },

    expiresAt: {
        type: Date,
        required: true
    }
});

// Automatically delete expired OTP records
otpCodeSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

module.exports = mongoose.model('OtpCode', otpCodeSchema);