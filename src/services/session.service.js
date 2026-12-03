const AuthSession = require('../models/AuthSession');

const revokeSession = (sessionId) =>
  AuthSession.updateOne({ _id: sessionId }, { revoked: true });

const revokeAllSessions = (userId) =>
  AuthSession.updateMany({ userId, revoked: false }, { revoked: true });

module.exports = { revokeSession, revokeAllSessions };