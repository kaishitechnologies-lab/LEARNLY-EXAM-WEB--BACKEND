const sessionService = require("../services/session.service");

// POST /api/auth/refresh
async function refresh(req, res) {
  const { accessToken, refreshToken, user } = await sessionService.refreshSession(
    req.body.refreshToken
  );

  res.status(200).json({
    success: true,
    message: "Token refreshed",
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
}

module.exports = { refresh };
