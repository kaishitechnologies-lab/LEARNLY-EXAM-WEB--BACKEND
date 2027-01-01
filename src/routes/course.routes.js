const express = require("express");
const validate = require("../middleware/validate");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const courseController = require("../controllers/course.controller");

const {
  createCourseSchema,
  updateCourseSchema,
  courseIdSchema,
  tutorIdSchema,
  courseQuerySchema,
  addPaperToCourseSchema,
  removePaperFromCourseSchema,
} = require("../validators/course.validator");

const router = express.Router();

// Public - Get all courses
router.get(
  "/",
  validate(courseQuerySchema, "query"),
  courseController.getAllCourses
);

// Public - Get courses by tutor
router.get(
  "/tutor/:tutorId",
  validate(tutorIdSchema, "params"),
  validate(courseQuerySchema, "query"),
  courseController.getCoursesByTutor
);

// Public - Get course by ID
router.get(
  "/:id",
  validate(courseIdSchema, "params"),
  courseController.getCourseById
);

// Tutor only - Create course
router.post(
  "/",
  authenticate,
  authorize("tutor"),
  validate(createCourseSchema),
  courseController.createCourse
);
// Tutor only - Add Paper to Course
router.post(
  "/:id/papers",
  authenticate,
  authorize("tutor"),
  validate(courseIdSchema, "params"),
  validate(addPaperToCourseSchema),
  courseController.addPaperToCourse
);

// Tutor only - Update course
router.put(
  "/:id",
  authenticate,
  authorize("tutor"),
  validate(courseIdSchema, "params"),
  validate(updateCourseSchema),
  courseController.updateCourse
);
// Tutor only - Remove Paper from Course
router.delete(
  "/:id/papers/:paperId",
  authenticate,
  authorize("tutor"),
  validate(removePaperFromCourseSchema, "params"),
  courseController.removePaperFromCourse
);
// Tutor only - Delete course
router.delete(
  "/:id",
  authenticate,
  authorize("tutor"),
  validate(courseIdSchema, "params"),
  courseController.deleteCourse
);

module.exports = router;