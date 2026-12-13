const { z } = require("zod");

// POST /api/auth/refresh
const refreshSchema = z
  .object({
    refreshToken: z
      .string({ error: "Refresh token is required" })
      .trim()
      .min(1, "Refresh token is required"),
  })
  .strict();

// POST /api/auth/logout  (body is optional)
const logoutSchema = z
  .object({
    allDevices: z.boolean({ error: "allDevices must be true or false" }).default(false),
  })
  .strict();

module.exports = { refreshSchema, logoutSchema };
