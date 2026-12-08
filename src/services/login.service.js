const bcrypt = require('bcrypt');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const verifyCredentials = async (email, password) => {
  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordOk = user && (await bcrypt.compare(password, user.passwordHash));
  if (!passwordOk) throw new AppError('Invalid email or password', 401);
  return user;
};

module.exports = { verifyCredentials };