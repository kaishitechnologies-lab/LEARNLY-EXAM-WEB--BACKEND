const router = require('express').Router();
const authenticate = require('../middleware/authenticate');
const { validateObjectId } = require('../validators/common.validator');
const {
  getExams, getExamById, getExamLevels, getExamSections,
} = require('../controllers/exam.controller');

router.use(authenticate);

router.get('/', getExams);
router.get('/:id', validateObjectId('id'), getExamById);
router.get('/:id/levels', validateObjectId('id'), getExamLevels);
router.get('/:id/sections', validateObjectId('id'), getExamSections);

module.exports = router;