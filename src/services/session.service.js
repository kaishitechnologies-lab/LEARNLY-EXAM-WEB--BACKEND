const AuthSession = require('../models/AuthSession');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const {
  hashToken, generateAccessToken, generateRefreshToken,
  verifyRefreshToken, REFRESH_MS,
} = require('./token.service');

const revokeSession = (sessionId) =>
  AuthSession.updateOne({ _id: sessionId }, { revoked: true });

const revokeAllSessions = (userId) =>
  AuthSession.updateMany({ userId, revoked: false }, { revoked: true });

// Refresh token rotation:
// exchange a valid refresh token for a NEW access token + NEW refresh token.
// The old refresh token stops working as soon as the new one is issued.
const refreshSession = async (refreshToken) => {
  if (!refreshToken || typeof refreshToken !== 'string') {
    throw new AppError('Refresh token is required', 400);
  }

  // 1. Signature + expiry
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw new AppError(
      err.name === 'TokenExpiredError'
        ? 'Refresh token expired. Please log in again.'
        : 'Invalid refresh token',
      401
    );
  }

  // 2. The session it belongs to must exist, be active and match the user
  const session = await AuthSession.findById(payload.sid);
  if (
    !session ||
    session.revoked ||
    session.expiresAt <= new Date() ||
    String(session.userId) !== payload.sub
  ) {
    throw new AppError('Session is no longer valid. Please log in again.', 401);
  }

  // 3. Reuse detection: a valid token that is not the latest one means an
  //    old token was replayed (possibly stolen) -> kill every session of the user
  const oldHash = hashToken(refreshToken);
  if (session.refreshTokenHash !== oldHash) {
    await revokeAllSessions(session.userId);
    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  // 4. The user must still exist
  const user = await User.findById(session.userId);
  if (!user) {
    await revokeSession(session._id);
    throw new AppError('User no longer exists', 401);
  }

  // 5. Rotate. The filter on the old hash makes this atomic:
  //    if two requests use the same token at once, only one wins.
  const accessToken = generateAccessToken(user, session._id);
  const newRefreshToken = generateRefreshToken(user, session._id);

  const rotated = await AuthSession.findOneAndUpdate(
    { _id: session._id, refreshTokenHash: oldHash, revoked: false },
    {
      refreshTokenHash: hashToken(newRefreshToken),
      expiresAt: new Date(Date.now() + REFRESH_MS),
    }
  );
  if (!rotated) {
    await revokeAllSessions(session.userId);
    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  return { accessToken, refreshToken: newRefreshToken, user };
};

module.exports = { revokeSession, revokeAllSessions, refreshSession };