const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const questionController = require("../controllers/question.controller");
const {
    createQuestionSchema,
    updateQuestionSchema,
    paperIdParamsSchema,
    questionIdParamsSchema,
} = require("../validators/question.validator");

const router = express.Router();

// Questions of a paper
router.post(
    "/papers/:paperId/questions",
    authenticate,
    authorize("tutor"),
    validate(paperIdParamsSchema, "params"),
    validate(createQuestionSchema),
    questionController.createQuestion
);

router.get(
    "/papers/:paperId/questions",
    authenticate,
    authorize("tutor", "student"),
    validate(paperIdParamsSchema, "params"),
    questionController.getQuestionsByPaper
);

// Single question
router.patch(
    "/questions/:id",
    authenticate,
    authorize("tutor"),
    validate(questionIdParamsSchema, "params"),
    validate(updateQuestionSchema),
    questionController.updateQuestion
);

router.delete(
    "/questions/:id",
    authenticate,
    authorize("tutor"),
    validate(questionIdParamsSchema, "params"),
    questionController.deleteQuestion
);

module.exports = router;