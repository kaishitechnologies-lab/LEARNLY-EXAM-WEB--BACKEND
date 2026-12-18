require('dotenv').config();
const mongoose = require('mongoose');
const Country = require('../models/Country');
const Category = require('../models/Category');
const Exam = require('../models/Exam');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const japan = await Country.findOneAndUpdate(
    { code: 'JP' },
    { $set: { code: 'JP', name: 'Japan', flag: '🇯🇵' } },
    { upsert: true, new: true }
  );

  const language = await Category.findOneAndUpdate(
    { slug: 'language-examination' },
    { $set: { slug: 'language-examination', name: 'Language Examination' } },
    { upsert: true, new: true }
  );

  await Exam.findOneAndUpdate(
    { countryId: japan._id, categoryId: language._id, name: 'JLPT' },
    {
      $set: {
        levels: ['N5', 'N4', 'N3', 'N2', 'N1'],
        sections: ['Vocabulary', 'Grammar', 'Reading', 'Listening'],
        passMarkPercent: 50, // placeholder, confirm the default with your lead
      },
    },
    { upsert: true, new: true }
  );

  console.log('Seed complete');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});