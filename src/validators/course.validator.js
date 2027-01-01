const { z } = require("zod");

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

// Create Course
const createCourseSchema = z
  .object({
    examId: objectIdSchema,
    title: z.string().trim().min(1, "Course title is required"),
    level: z.string().trim().min(1, "Course level is required"),
  })
  .strict();

// Update Course
const updateCourseSchema = z
  .object({
    title: z.string().trim().min(1, "Course title is required").optional(),
    level: z.string().trim().min(1, "Course level is required").optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

// Course ID parameter
const courseIdSchema = z.object({
  id: objectIdSchema,
});
// Tutor ID parameter
const tutorIdSchema = z.object({
  tutorId: objectIdSchema,
});
// Add Paper to Course
const addPaperToCourseSchema = z.object({
  paperId: objectIdSchema,
});
// Remove Paper from Course
const removePaperFromCourseSchema = z.object({
  id: objectIdSchema,
  paperId: objectIdSchema,
});
// Course list query
const courseQuerySchema = z.object({
  level: z.string().trim().optional(),
  examId: objectIdSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
});

module.exports = {
  createCourseSchema,
  updateCourseSchema,
  courseIdSchema,
  tutorIdSchema,
  courseQuerySchema,
  addPaperToCourseSchema,
  removePaperFromCourseSchema,
};
