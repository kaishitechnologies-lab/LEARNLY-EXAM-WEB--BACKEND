const { z } = require("zod");

const {
    OPTION_IDS,
    OPTION_TEXT_MAX,
    OPTIONS_MIN,
    PROMPT_MAX,
    SENTENCE_MAX,
    EXPLANATION_MAX,
    EXAMPLE_TEXT_MAX,
    TRANSCRIPT_MAX,
    BULK_QUESTIONS_MAX,
} = require("../constants/question.constants");

// ObjectId
const objectId = (label) =>
    z
        .string({ error: `${label} is required` })
        .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

// Options
const optionSchema = z
    .object({
        id: z.enum(OPTION_IDS, { error: `Option id must be one of ${OPTION_IDS.join(", ")}` }),
        text: z
            .string({ error: "Option text is required" })
            .trim()
            .min(1, "Option text is required")
            .max(OPTION_TEXT_MAX, `Option text must be at most ${OPTION_TEXT_MAX} characters`),
    })
    .strict();

// Examples
const exampleSchema = z
    .object({
        japanese: z
            .string({ error: "Japanese example is required" })
            .trim()
            .min(1, "Japanese example is required")
            .max(EXAMPLE_TEXT_MAX, `Example (Japanese) must be at most ${EXAMPLE_TEXT_MAX} characters`),
        english: z
            .string({ error: "English example is required" })
            .trim()
            .min(1, "English example is required")
            .max(EXAMPLE_TEXT_MAX, `Example (English) must be at most ${EXAMPLE_TEXT_MAX} characters`),
    }, { error: (issue) => (issue.input === undefined ? "Example is required" : undefined) })
    .strict();

const questionFields = z.object({
    prompt: z
        .string({ error: "Prompt is required" })
        .trim()
        .min(1, "Prompt is required")
        .max(PROMPT_MAX, `Prompt must be at most ${PROMPT_MAX} characters`),

    sentence: z
        .string()
        .trim()
        .max(SENTENCE_MAX, `Sentence must be at most ${SENTENCE_MAX} characters`)
        .optional(),

    options: z
        .array(optionSchema, { error: "Options are required" })
        .min(OPTIONS_MIN, `At least ${OPTIONS_MIN} options are required`)
        .max(OPTION_IDS.length, `At most ${OPTION_IDS.length} options are allowed`),

    correctOptionId: z.enum(OPTION_IDS, {
        error: `Correct option must be one of ${OPTION_IDS.join(", ")}`,
    }),

    explanation: z
        .string({ error: "Explanation is required" })
        .trim()
        .min(1, "Explanation is required")
        .max(EXPLANATION_MAX, `Explanation must be at most ${EXPLANATION_MAX} characters`),

    example: exampleSchema,

    audioUrl: z.union([z.url("Enter a valid audio URL"), z.literal("")]).optional(),

    transcript: z
        .string()
        .trim()
        .max(TRANSCRIPT_MAX, `Transcript must be at most ${TRANSCRIPT_MAX} characters`)
        .optional(),
});

function checkOptions(data, ctx) {
    if (!data.options) return;

    const ids = data.options.map((option) => option.id);

    if (new Set(ids).size !== ids.length) {
        ctx.addIssue({ code: "custom", path: ["options"], message: "Option ids must be unique" });
    }

    if (data.correctOptionId && !ids.includes(data.correctOptionId)) {
        ctx.addIssue({
            code: "custom",
            path: ["correctOptionId"],
            message: "Correct option must be one of the given options",
        });
    }
}

const createQuestionSchema = questionFields.strict().superRefine(checkOptions);

const updateQuestionSchema = questionFields
    .partial()
    .strict()
    .superRefine(checkOptions)
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required to update",
    });

const bulkQuestionsSchema = z
    .object({
        questions: z
            .array(createQuestionSchema, { error: "Questions are required" })
            .min(1, "At least 1 question is required")
            .max(BULK_QUESTIONS_MAX, `At most ${BULK_QUESTIONS_MAX} questions per request`),
    })
    .strict();

const paperIdParamsSchema = z.object({ paperId: objectId("paper id") });
const questionIdParamsSchema = z.object({ id: objectId("question id") });

module.exports = {
    createQuestionSchema,
    updateQuestionSchema,
    bulkQuestionsSchema,
    paperIdParamsSchema,
    questionIdParamsSchema,
};