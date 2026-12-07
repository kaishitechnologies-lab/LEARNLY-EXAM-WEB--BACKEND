const bcrypt = require("bcrypt"); // or 'bcryptjs', match package.json
const User = require("../models/User");
const AppError = require("../utils/AppError");
const { createSession } = require("../services/token.service");

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+passwordHash");
    const passwordOk =
      user && (await bcrypt.compare(password, user.passwordHash));
    if (!passwordOk) throw new AppError("Invalid email or password", 401);

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in",
        code: "EMAIL_NOT_VERIFIED",
        data: { email: user.email },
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
