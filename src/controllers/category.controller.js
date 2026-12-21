const Category = require('../models/Category');

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, message: 'Categories retrieved', data: categories });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCategories };