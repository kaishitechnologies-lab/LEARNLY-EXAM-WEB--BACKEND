const Question = require("../models/Question");
const Paper = require("../models/Paper");
const AppError = require("../utils/AppError");

async function findOwnPaper(paperId, tutorId) {
    const paper = await Paper.findById(paperId);

    if (!paper) {
        throw new AppError("Paper not found", 404);
    }

    if (paper.tutorId.toString() !== tutorId) {
        throw new AppError("You can only manage questions in your own papers", 403);
    }

    return paper;
}

async function updateTotalQuestions(paperId) {
    const totalQuestions = await Question.countDocuments({ paperId });

    await Paper.updateOne({ _id: paperId }, { totalQuestions });
}

async function findOwnQuestion(questionId, tutorId) {
    const question = await Question.findById(questionId);

    if (!question) {
        throw new AppError("Question not found", 404);
    }

    if (question.tutorId.toString() !== tutorId) {
        throw new AppError("You can only manage your own questions", 403);
    }

    return question;
}

async function createQuestion(paperId, tutorId, data) {
    await findOwnPaper(paperId, tutorId);

    const question = await Question.create({ ...data, paperId, tutorId });

    await updateTotalQuestions(paperId);

    return question;
}

async function getQuestionsByPaper(paperId, tutorId) {
    await findOwnPaper(paperId, tutorId);

    return Question.find({ paperId, tutorId }).sort({ _id: 1 });
}

async function getQuestionForStudent(paperId) {
    const paper = await Paper.findOne({ _id: paperId, status: "Published" });

    if (!paper) {
        throw new AppError("Paper not found", 404);
    }

    return Question.find({ paperId })
        .select("-correctOptionId -explanation -example -tutorId")
        .sort({ _id: 1 });
}

async function updateQuestion(questionId, tutorId, data) {
    const question = await findOwnQuestion(questionId, tutorId);

    question.set(data);

    const optionIds = question.options.map((option) => option.id);

    if (!optionIds.includes(question.correctOptionId)) {
        throw new AppError("Correct option must be one of the given options", 400);
    }

    await question.save();

    return question;
}

async function deleteQuestion(questionId, tutorId) {
    const question = await findOwnQuestion(questionId, tutorId);

    await question.deleteOne();

    await updateTotalQuestions(question.paperId);
}

module.exports = {
    createQuestion,
    getQuestionsByPaper,
    getQuestionForStudent,
    updateQuestion,
    deleteQuestion,
};