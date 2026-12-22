const { z } = require('zod');
const AppError = require('../utils/AppError');

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

// For request bodies (Zod)
const objectIdSchema = z.string().regex(OBJECT_ID, 'Invalid id');

// For route params: validateObjectId('id')
const validateObjectId = (...names) => (req, res, next) => {
  for (const name of names) {
    if (!OBJECT_ID.test(req.params[name] || '')) {
      return next(new AppError(`Invalid ${name}`, 400));
    }
  }
  next();
};

// "Referenced record exists" check
const ensureExists = async (Model, id, label = 'Record', status = 404) => {
  const doc = await Model.findById(id);
  if (!doc) throw new AppError(`${label} not found`, status);
  return doc;
};

module.exports = { objectIdSchema, validateObjectId, ensureExists };