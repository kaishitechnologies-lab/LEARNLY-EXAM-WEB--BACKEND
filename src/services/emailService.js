
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL,
        pass: process.env.GMAIL_APP_PASSWORD
    }
});

const sendOTPEmail = async (email, otp) => {
    const mailOptions = {
        from: process.env.GMAIL,
        to: email,
        subject: 'Learnly - Account Verification OTP',
        html: `
            <h2>Learnly Account Verification</h2>
            <p>Your OTP code is:</p>
            <h1>${otp}</h1>
            <p>This OTP is valid for 10 minutes.</p>
            <p>Please do not share this code with anyone.</p>
        `
    };

    await transporter.sendMail(mailOptions);
};

module.exports = { sendOTPEmail };
