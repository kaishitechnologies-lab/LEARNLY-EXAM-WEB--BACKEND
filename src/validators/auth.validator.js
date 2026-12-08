const { z } = require("zod");

const {
  AVATAR_IDS,
  EXAM_CATEGORIES,
  TARGET_COUNTRIES,
  MAX_EXPERIENCE_YEARS,
  FULL_NAME_MAX,
  TITLE_MAX,
  PASSWORD_MIN,
  PASSWORD_MAX,
} = require("../constants/user.constants");

// Fields shared by student and tutor registration
const baseRegisterFields = {
    fullName: z
        .string({ error: "Full name is required" })
        .trim()
        .min(1, "Full name is required")
        .max(FULL_NAME_MAX, `Full name must be at most ${FULL_NAME_MAX} characters`),

    email: z
        .string({ error: "Email is required" })
        .trim()
        .toLowerCase()
        .pipe(z.email("Enter a valid email address")),

    password: z
        .string({ error: "Password is required" })
        .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters`)
        .max(PASSWORD_MAX, `Password must be at most ${PASSWORD_MAX} characters`),

    confirmPassword: z.string({ error: "Please confirm your password" }),

    avatar: z.enum(AVATAR_IDS, { error: "Invalid avatar" }).default("welcome"),

    agreement: z.literal(true, { error: "You must accept the terms" }),
};

const passwordsMatch = (data) => data.password === data.confirmPassword;
const passwordsMatchError = {
    message: "Passwords do not match",
    path: ["confirmPassword"],
};

// POST /api/auth/register/student
const registerStudentSchema = z
    .object(baseRegisterFields)
    .strict()
    .refine(passwordsMatch, passwordsMatchError);

// POST /api/auth/register/tutor
const registerTutorSchema = z
    .object({
        ...baseRegisterFields,

        title: z
            .string({ error: "Professional title is required" })
            .trim()
            .min(1, "Professional title is required")
            .max(TITLE_MAX, `Title must be at most ${TITLE_MAX} characters`),

        experienceYears: z
            .number({ error: "Experience must be a number" })
            .int("Experience must be a whole number of years")
            .min(0, "Experience can't be negative")
            .max(MAX_EXPERIENCE_YEARS, `Experience must be at most ${MAX_EXPERIENCE_YEARS} years`),

        specialization: z.enum(EXAM_CATEGORIES, { error: "Invalid exam specialization" }),

        countries: z
            .array(z.enum(TARGET_COUNTRIES, { error: "Invalid country" }))
            .min(1, "Select at least one country"),
    })
    .strict()
    .refine(passwordsMatch, passwordsMatchError);

module.exports = { registerStudentSchema, registerTutorSchema };