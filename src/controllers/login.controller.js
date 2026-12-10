const { verifyCredentials } = require("../services/login.service");
const { createSession } = require("../services/token.service");
const { createAndSendSignupOTP } = require("../services/otp.service");

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await verifyCredentials(email, password);

    if (!user.isVerified) {
      try {
        await createAndSendSignupOTP(user);
      } catch (err) {
        console.error("Could not send verification OTP:", err.message);
      }

      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in",
        code: "EMAIL_NOT_VERIFIED",
        data: { email: user.email, userId: user._id },
      });
    }

    const { accessToken, refreshToken } = await createSession(user, req);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          username: user.username,
          role: user.role,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { login };
