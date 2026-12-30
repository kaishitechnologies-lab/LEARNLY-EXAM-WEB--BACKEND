const AuthSession = require("../models/AuthSession");
const { verifyAccessToken } = require("../services/token.service");

// Extra access- Draft papers
module.exports = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next();

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    return next();
  }

  try {
    const session = payload.sid ? await AuthSession.findById(payload.sid) : null;
    if (
      session &&
      !session.revoked &&
      session.expiresAt > new Date() &&
      String(session.userId) === payload.sub
    ) {
      req.user = { id: payload.sub, role: payload.role, sessionId: payload.sid };
    }
    next();
  } catch (err) {
    next(err);
  }
};
