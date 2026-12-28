const questionService = require("../services/question.service");

// create question - POST /api/papers/:paperId/questions
async function createQuestion(req, res) {
    const question = await questionService.createQuestion(
        req.validated.params.paperId,
        req.user.id,
        req.body
    );

    res.status(201).json({
        success: true,
        message: "Question created successfully",
        data: { question },
    });
}

// get all questions - GET /api/papers/:paperId/questions
async function getQuestionsByPaper(req, res) {
    const { paperId } = req.validated.params;

    const questions = req.user.role === "student"
        ? await questionService.getQuestionsForStudent(paperId)
        : await questionService.getQuestionsByPaper(paperId, req.user.id);

    res.status(200).json({
        success: true,
        message: "Questions retrieved successfully",
        data: { questions },
    });
}

// update a question - PATCH /api/questions/:id
async function updateQuestion(req, res) {
    const question = await questionService.updateQuestion(
        req.validated.params.id,
        req.user.id,
        req.body
    );

    res.status(200).json({
        success: true,
        message: "Question updated successfully",
        data: { question },
    });
}

// delete a question - DELETE /api/questions/:id
async function deleteQuestion(req, res) {
    await questionService.deleteQuestion(req.validated.params.id, req.user.id);

    res.status(200).json({
        success: true,
        message: "Question deleted successfully",
        data: null,
    });
}

module.exports = {
    createQuestion,
    getQuestionsByPaper,
    updateQuestion,
    deleteQuestion,
};