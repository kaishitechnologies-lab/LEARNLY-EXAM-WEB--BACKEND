const mongoose = require('mongoose');
const Exam = require('../models/Exam');
const AppError = require('../utils/AppError');

const {
  buildSearchFilter,
  buildFilter,
  buildPagination,
  buildPaginationResult,
} = require('../utils/query.helper');

const withRefs = (query) =>
  query.populate('countryId', 'name code flag').populate('categoryId', 'name slug');

// Pass `fields` to fetch only those fields, without populating refs
const findExam = async (id, fields) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid exam id', 400);

  const query = Exam.findById(id);
  const exam = await (fields ? query.select(fields) : withRefs(query));
  if (!exam) throw new AppError('Exam not found', 404);
  return exam;
};

const getExams = async (req, res, next) => {
  try {
    const { countryId, categoryId, search } = req.query;

    // Reject malformed ids before they reach the database
    for (const [name, value] of Object.entries({ countryId, categoryId })) {
      if (value && !mongoose.isValidObjectId(value)) {
        throw new AppError(`Invalid ${name}`, 400);
      }
    }

    const filter = {
      ...buildFilter({ countryId, categoryId }, ['countryId', 'categoryId']),
      ...buildSearchFilter(search, ['name']),
    };

    const pagination = buildPagination(req.query.page, req.query.limit);

    const [exams, total] = await Promise.all([
      withRefs(
        Exam.find(filter).sort({ name: 1 }).skip(pagination.skip).limit(pagination.limit)
      ),
      Exam.countDocuments(filter),
    ]);

    res.json({
      success: true,
      message: 'Exams retrieved',
      data: exams,
      pagination: buildPaginationResult(total, pagination.page, pagination.limit),
    });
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
    const exam = await findExam(req.params.id, 'name levels');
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
    const exam = await findExam(req.params.id, 'name sections');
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