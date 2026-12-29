const { z } = require("zod");
const {
  PAPER_DIFFICULTIES,
  PAPER_STATUSES,
  PAPER_TITLE_MAX,
  MIN_DURATION_MINS,
  MAX_DURATION_MINS,
  MIN_PASS_MARK,
  MAX_PASS_MARK,
} = require("../constants/paper.constants");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const objectIdField = (label) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .regex(OBJECT_ID_REGEX, `Invalid ${label}`);

const paperEditableFields = {
  title: z
    .string({ error: "Paper title is required" })
    .trim()
    .min(1, "Paper title is required")
    .max(PAPER_TITLE_MAX, `Title must be at most ${PAPER_TITLE_MAX} characters`),

  level: z
    .string({ error: "Level is required" })
    .trim()
    .min(1, "Level is required")
    .max(30, "Level must be at most 30 characters"),

  section: z
    .string({ error: "Section is required" })
    .trim()
    .min(1, "Section is required")
    .max(40, "Section must be at most 40 characters")
    .toLowerCase(),

  difficulty: z.enum(PAPER_DIFFICULTIES, {
    error: `Difficulty must be one of: ${PAPER_DIFFICULTIES.join(", ")}`,
  }),

  durationMins: z
    .number({ error: "Duration must be a number" })
    .int("Duration must be a whole number of minutes")
    .min(MIN_DURATION_MINS, `Duration must be at least ${MIN_DURATION_MINS} minute`)
    .max(MAX_DURATION_MINS, `Duration must be at most ${MAX_DURATION_MINS} minutes`),

  passMarkPercent: z
    .number({ error: "Pass mark percent must be a number" })
    .min(MIN_PASS_MARK, `Pass mark must be at least ${MIN_PASS_MARK}%`)
    .max(MAX_PASS_MARK, `Pass mark must be at most ${MAX_PASS_MARK}%`),
};

// POST /api/papers
const createPaperSchema = z
  .object({
    examId: objectIdField("exam ID"),
    ...paperEditableFields,
  })
  .strict();

// PATCH /api/papers/:id
const updatePaperSchema = z
  .object(paperEditableFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update",
  });

// GET /api/papers?examId=&level=&section=&difficulty=&page=&limit=
const listPapersQuerySchema = z
  .object({
    examId: objectIdField("exam ID").optional(),
    level: z.string().trim().min(1, "Level cannot be empty").optional(),
    section: z.string().trim().min(1, "Section cannot be empty").toLowerCase().optional(),
    difficulty: paperEditableFields.difficulty.optional(),
    page: z.coerce
      .number({ error: "Page must be a number" })
      .int("Page must be a whole number")
      .min(1, "Page must be at least 1")
      .default(1),
    limit: z.coerce
      .number({ error: "Limit must be a number" })
      .int("Limit must be a whole number")
      .min(1, "Limit must be at least 1")
      .max(100, "Limit must be at most 100")
      .default(20),
  })
  .strict();

// GET /api/papers/mine?examId=&level=&section=&difficulty=&status=&page=&limit=
const listTutorPapersQuerySchema = listPapersQuerySchema
  .extend({
    status: z
      .enum(PAPER_STATUSES, {
        error: `Status must be one of: ${PAPER_STATUSES.join(", ")}`,
      })
      .optional(),
  })
  .strict();

// Route param :id
const paperIdParamSchema = z
  .object({
    id: objectIdField("paper ID"),
  })
  .strict();

module.exports = {
  createPaperSchema,
  updatePaperSchema,
  listPapersQuerySchema,
  listTutorPapersQuerySchema,
  paperIdParamSchema,
};
