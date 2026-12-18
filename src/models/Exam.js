const mongoose = require('mongoose');

const examSchema = new mongoose.Schema(
  {
    countryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Country', required: true, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    name: { type: String, required: true, trim: true },
    levels: { type: [String], default: [] },
    sections: { type: [String], default: [] },
    passMarkPercent: { type: Number, min: 0, max: 100 },
  },
  { collection: 'exams', timestamps: true }
);

examSchema.index({ countryId: 1, categoryId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Exam', examSchema);