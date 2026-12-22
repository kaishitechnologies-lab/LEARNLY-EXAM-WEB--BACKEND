const mongoose = require('mongoose');
const Exam = require('../models/Exam');
const AppError = require('../utils/AppError');

const withRefs = (query) =>
  query.populate('countryId', 'name code flag').populate('categoryId', 'name slug');

const findExam = async (id) => {
  const exam = await withRefs(Exam.findById(id));
  if (!exam) throw new AppError('Exam not found', 404);
  return exam;
};

const getExams = async (req, res, next) => {
  try {
    const { countryId, categoryId, search } = req.query;
    const filter = {};

    if (countryId) {
      if (!mongoose.isValidObjectId(countryId)) throw new AppError('Invalid countryId', 400);
      filter.countryId = countryId;
    }
    if (categoryId) {
      if (!mongoose.isValidObjectId(categoryId)) throw new AppError('Invalid categoryId', 400);
      filter.categoryId = categoryId;
    }
    if (search) {
      const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.name = new RegExp(escaped, 'i');
    }

    const exams = await withRefs(Exam.find(filter).sort({ name: 1 }));
    res.json({ success: true, message: 'Exams retrieved', data: exams });
  } catch (err) {
    next(err);
  }
};

const getExamById = async (req, res, next) => {
  try {
    const exam = await findExam(req.params.id);
    res.json({ success: true, message: 'Exam retrieved', data: exam });
  } catch (err) {
    next(err);
  }
};

const getExamLevels = async (req, res, next) => {
  try {
    const exam = await findExam(req.params.id);
    res.json({
      success: true,
      message: 'Exam levels retrieved',
      data: { examId: exam._id, name: exam.name, levels: exam.levels },
    });
  } catch (err) {
    next(err);
  }
};

const getExamSections = async (req, res, next) => {
  try {
    const exam = await findExam(req.params.id);
    res.json({
      success: true,
      message: 'Exam sections retrieved',
      data: { examId: exam._id, name: exam.name, sections: exam.sections },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getExams, getExamById, getExamLevels, getExamSections };