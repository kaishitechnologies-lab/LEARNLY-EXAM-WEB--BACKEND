const Course = require("../models/Course");
const User = require("../models/User");
const Exam = require("../models/Exam");
const AppError = require("../utils/AppError");
require("../models/Paper");
// Validate Exam and Course Level
async function validateExamAndLevel(examId, level) {
  const exam = await Exam.findById(examId);

  if (!exam) {
    throw new AppError("Exam not found", 404);
  }

  if (!exam.levels.includes(level)) {
    throw new AppError("Invalid course level for this exam", 400);
  }

  return exam;
}

// Create Course
async function createCourse(data, tutorId) {
  const tutor = await User.findOne({
    _id: tutorId,
    role: "tutor",
  });

  if (!tutor) {
    throw new AppError("Tutor not found", 404);
  }

  await validateExamAndLevel(data.examId, data.level);

  const course = await Course.create({
    tutorId,
    examId: data.examId,
    title: data.title,
    level: data.level,
  });

  return course;
}

// Update Course
async function updateCourse(courseId, tutorId, data) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  if (course.tutorId.toString() !== tutorId.toString()) {
    throw new AppError("You are not allowed to update this course", 403);
  }

  if (data.level !== undefined) {
    await validateExamAndLevel(course.examId, data.level);
  }

  Object.assign(course, data);

  await course.save();

  return course;
}

// Delete Course
async function deleteCourse(courseId, tutorId) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  if (course.tutorId.toString() !== tutorId.toString()) {
    throw new AppError("You are not allowed to delete this course", 403);
  }

  await Course.deleteOne({ _id: courseId });

  return { message: "Course deleted successfully" };
}

// Get All Courses
async function getAllCourses() {
  const courses = await Course.find()
    .populate("tutorId", "fullName email")
    .populate("examId")
    .sort({ createdAt: -1 });

  return courses;
}

// Get Course By ID
async function getCourseById(courseId) {
  const course = await Course.findById(courseId)
    .populate("tutorId", "fullName email")
    .populate("examId")
    .populate("paperIds");

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  return course;
}

// Get Courses By Tutor
async function getCoursesByTutor(tutorId) {
  const courses = await Course.find({ tutorId })
    .populate("tutorId", "fullName email")
    .sort({ createdAt: -1 });

  return courses;
}

module.exports = {createCourse,updateCourse, deleteCourse,getAllCourses, getCourseById, getCoursesByTutor};
  
  
 
  
 
 

