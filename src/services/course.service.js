const Course = require("../models/Course");
const User = require("../models/User");
const AppError = require("../utils/AppError");

async function createCourse(data, tutorId) {
  const tutor = await User.findOne({
    _id: tutorId,
    role: "tutor",
  });

  if (!tutor) {
    throw new AppError("Tutor not found", 404);
  }

  const course = await Course.create({
    tutorId,
    examId: data.examId,
    title: data.title,
    level: data.level,
  });

  return course;
}
async function updateCourse(courseId, tutorId, data) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  if (course.tutorId.toString() !== tutorId.toString()) {
    throw new AppError("You are not allowed to update this course", 403);
  }

  Object.assign(course, data);

  await course.save();

  return course;
}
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
async function getAllCourses() {
  const courses = await Course.find()
    .populate("tutorId", "fullName email")
    .populate("examId")
    .sort({ createdAt: -1 });

  return courses;
}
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
async function getCoursesByTutor(tutorId) {
  const courses = await Course.find({ tutorId })
    .populate("tutorId", "fullName email")
    .sort({ createdAt: -1 });

  return courses;
}
module.exports = {
  createCourse,
  updateCourse,
  deleteCourse,
  getAllCourses,
  getCourseById,
  getCoursesByTutor,
};