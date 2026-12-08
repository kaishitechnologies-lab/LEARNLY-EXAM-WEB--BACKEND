const authService = require("../services/auth.service");

// POST /api/auth/register/student
async function registerStudent(req, res) {
    console.log('data come from frontend bla bla bla', req.body);
    const user = await authService.registerStudent(req.body);

    res.status(201).json({
        success: true,
        message: "Student account created. Please verify your email.",
        data: { user },
    });
}

// POST /api/auth/register/tutor
async function registerTutor(req, res) {
    const user = await authService.registerTutor(req.body);

    res.status(201).json({
        success: true,
        message: "Tutor account created. Please verify your email.",
        data: { user },
    });
}

module.exports = { registerStudent, registerTutor };