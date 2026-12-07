
const express = require('express');

const {
    sendOTP,
    verifyOTPCode,
    resendOTP
} = require('../controllers/otpController');

const router = express.Router();

router.post('/send', sendOTP);
router.post('/verify', verifyOTPCode);
router.post('/resend', resendOTP);

module.exports = router;
