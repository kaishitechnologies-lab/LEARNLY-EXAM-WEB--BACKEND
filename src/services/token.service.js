const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const AuthSession = require('../models/AuthSession');

const ACCESS_EXPIRES = '15m';
const REFRESH_EXPIRES = '7d';
const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const generateAccessToken = (user, sessionId) =>
  jwt.sign({ sub: String(user._id), role: user.role, sid: String(sessionId) },
    process.env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });

const generateRefreshToken = (user, sessionId) =>
  jwt.sign({ sub: String(user._id), sid: String(sessionId), jti: crypto.randomUUID() },
    process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });

const verifyAccessToken = (token) => jwt.verify(token, process.env.JWT_ACCESS_SECRET);
const verifyRefreshToken = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET);

// Called by login (me) and used as a base by refresh (Dev D)
const createSession = async (user, req) => {
  const session = new AuthSession({
    userId: user._id,
    refreshTokenHash: 'pending',
    deviceInfo: req?.headers?.['user-agent'],
    ipAddress: req?.ip,
    expiresAt: new Date(Date.now() + REFRESH_MS),
  });

  const accessToken = generateAccessToken(user, session._id);
  const refreshToken = generateRefreshToken(user, session._id);
  session.refreshTokenHash = hashToken(refreshToken);
  await session.save();

  return { accessToken, refreshToken };
};

module.exports = {
  hashToken, generateAccessToken, generateRefreshToken,
  verifyAccessToken, verifyRefreshToken, createSession,
  REFRESH_MS,
};