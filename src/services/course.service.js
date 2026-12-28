const Course = require("../models/Course");
const User = require("../models/User");
const Exam = require("../models/Exam");
const AppError = require("../utils/AppError");
const Paper = require("../models/Paper");

const {
  buildSearchFilter,
  buildFilter,
  buildPagination,
  buildPaginationResult,
} = require("../utils/query.helper");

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

// Get All Courses with Search, Filter and Pagination
async function getAllCourses(query = {}) {
  const {
    search,
    level,
    examId,
    page = 1,
    limit = 10,
  } = query;

  // Build filter conditions
  const filter = {
    ...buildFilter({ level, examId }, ["level", "examId"]),
    ...buildSearchFilter(search, ["title"]),
  };

  // Build pagination values
  const pagination = buildPagination(page, limit);

  // Get total matching courses
  const totalItems = await Course.countDocuments(filter);

  // Get courses with pagination
  const courses = await Course.find(filter)
    .populate("tutorId", "fullName email")
    .populate("examId")
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  // Build pagination metadata
  const paginationResult = buildPaginationResult(
    totalItems,
    pagination.page,
    pagination.limit
  );

  return {
    courses,
    pagination: paginationResult,
  };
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

// Get Courses By Tutor with Search, Filter and Pagination
async function getCoursesByTutor(tutorId, query = {}) {
  const {
    search,
    level,
    examId,
    page = 1,
    limit = 10,
  } = query;

  // Keep tutorId as a mandatory filter
  const filter = {
    tutorId,
    ...buildFilter({ level, examId }, ["level", "examId"]),
    ...buildSearchFilter(search, ["title"]),
  };

  // Build pagination values
  const pagination = buildPagination(page, limit);

  // Get total matching courses
  const totalItems = await Course.countDocuments(filter);

  // Get courses with pagination
  const courses = await Course.find(filter)
    .populate("tutorId", "fullName email")
    .populate("examId")
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  // Build pagination metadata
  const paginationResult = buildPaginationResult(
    totalItems,
    pagination.page,
    pagination.limit
  );

  return {
    courses,
    pagination: paginationResult,
  };
}
// Add Paper to Course
async function addPaperToCourse(courseId, tutorId, paperId) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  if (course.tutorId.toString() !== tutorId.toString()) {
    throw new AppError("You are not allowed to manage this course", 403);
  }

  const paper = await Paper.findById(paperId);

  if (!paper) {
    throw new AppError("Paper not found", 404);
  }

  if (paper.tutorId.toString() !== tutorId.toString()) {
    throw new AppError("You can only add your own papers", 403);
  }

  if (paper.examId.toString() !== course.examId.toString()) {
    throw new AppError("Paper and course must belong to the same exam", 400);
  }

  const alreadyExists = course.paperIds.some(
  (id) => id.toString() === paper._id.toString()
);

  if (alreadyExists) {
    throw new AppError("Paper already added to this course", 409);
  }

  course.paperIds.push(paperId);

  await course.save();

  return course;
}
// Remove Paper from Course
async function removePaperFromCourse(courseId, tutorId, paperId) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  if (course.tutorId.toString() !== tutorId.toString()) {
    throw new AppError("You are not allowed to manage this course", 403);
  }

  const paperIndex = course.paperIds.findIndex(
    (id) => id.toString() === paperId
  );

  if (paperIndex === -1) {
    throw new AppError("Paper is not assigned to this course", 404);
  }

  course.paperIds.splice(paperIndex, 1);

  await course.save();

  return course;
}

module.exports = {createCourse,updateCourse, deleteCourse,getAllCourses, getCourseById, getCoursesByTutor, addPaperToCourse,removePaperFromCourse};
  
  
 
  
 
 

