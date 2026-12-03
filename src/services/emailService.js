
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendOTPEmail = async (email, otp) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Learnly - Account Verification OTP',
        html: `
            <h2>Learnly Account Verification</h2>
            <p>Your OTP code is:</p>
            <h1>${otp}</h1>
            <p>This OTP is valid for 5 minutes.</p>
            <p>Please do not share this code with anyone.</p>
        `
    };

    await transporter.sendMail(mailOptions);
};

module.exports = { sendOTPEmail };
