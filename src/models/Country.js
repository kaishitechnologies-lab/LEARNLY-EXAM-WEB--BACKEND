const mongoose = require('mongoose');

const countrySchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    flag: { type: String, trim: true },
  },
  { collection: 'countries', timestamps: true }
);

module.exports = mongoose.model('Country', countrySchema);