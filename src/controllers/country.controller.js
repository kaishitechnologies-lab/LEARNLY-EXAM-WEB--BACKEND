const Country = require('../models/Country');

const getCountries = async (req, res, next) => {
  try {
    const countries = await Country.find().sort({ name: 1 });
    res.json({ success: true, message: 'Countries retrieved', data: countries });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCountries };