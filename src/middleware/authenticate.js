const AppError = require('../utils/AppError');
const { verifyAccessToken } = require('../services/token.service');

module.exports = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new AppError('Authentication required', 401));

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role, sessionId: payload.sid };
    next();
  } catch (err) {
    next(new AppError(
      err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid token', 401));
  }
};