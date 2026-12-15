const { z } = require("zod");
const { PASSWORD_MIN, PASSWORD_MAX } = require("../constants/user.constants");

const emailField = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

// POST /api/auth/forgot-password
const forgotPasswordSchema = z
  .object({
    email: emailField,
  })
  .strict();

// POST /api/auth/reset-password
const resetPasswordSchema = z
  .object({
    email: emailField,

    otp: z
      .string({ error: "Recovery code is required" })
      .trim()
      .regex(/^\d{6}$/, "Recovery code must be a 6-digit number"),

    newPassword: z
      .string({ error: "New password is required" })
      .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters`)
      .max(PASSWORD_MAX, `Password must be at most ${PASSWORD_MAX} characters`),

    confirmPassword: z.string({ error: "Please confirm your new password" }),
  })
  .strict()
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

module.exports = { forgotPasswordSchema, resetPasswordSchema };
