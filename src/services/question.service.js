const Question = require("../models/Question");
const AppError = require("../utils/AppError");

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
    // should check the paper exists and belongs to this tutor - paper modal is needed 

    const question = await Question.create({ ...data, paperId, tutorId });

    // should update totalquestions of paper helper

    return question;
}

async function getQuestionsByPaper(paperId, tutorId) {
    // should add the student view (published papers only, answers hidden)
    // paper modal is needed 

    return Question.find({ paperId, tutorId }).sort({ _id: 1 });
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

    // should update totalquestions of paper helper
}

module.exports = {
    createQuestion,
    getQuestionsByPaper,
    updateQuestion,
    deleteQuestion,
};