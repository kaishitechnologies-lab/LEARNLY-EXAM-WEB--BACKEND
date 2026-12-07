const mongoose = require('mongoose');

const authSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    refreshTokenHash: { type: String, required: true },
    deviceInfo: String,
    ipAddress: String,
    revoked: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
  },
  {
    collection: 'authSessions',
    timestamps: { createdAt: true, updatedAt: false },
  }
);

authSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL

module.exports = mongoose.model('AuthSession', authSessionSchema);