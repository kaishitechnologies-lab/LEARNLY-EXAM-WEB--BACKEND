const AppError = require('../utils/AppError');
const AuthSession = require('../models/AuthSession');
const { verifyAccessToken } = require('../services/token.service');

module.exports = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new AppError('Authentication required', 401));

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    return next(
      new AppError(
        err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid token',
        401
      )
    );
  }

  try {
    const session = payload.sid ? await AuthSession.findById(payload.sid) : null;
    if (
      !session ||
      session.revoked ||
      session.expiresAt <= new Date() ||
      String(session.userId) !== payload.sub
    ) {
      return next(new AppError('Session is no longer valid. Please log in again.', 401));
    }

    req.user = { id: payload.sub, role: payload.role, sessionId: payload.sid };
    next();
  } catch (err) {
    next(err);
  }
};