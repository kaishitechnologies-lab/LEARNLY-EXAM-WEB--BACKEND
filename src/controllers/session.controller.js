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

// POST /api/auth/logout
// Needs a valid access token (authenticate middleware sets req.user).
// body { allDevices: true } logs the user out of every device.
async function logout(req, res) {
  if (req.body.allDevices) {
    await sessionService.revokeAllSessions(req.user.id);
  } else {
    await sessionService.revokeSession(req.user.sessionId);
  }

  res.status(200).json({
    success: true,
    message: req.body.allDevices
      ? "Logged out from all devices"
      : "Logged out successfully",
  });
}

module.exports = { refresh, logout };
