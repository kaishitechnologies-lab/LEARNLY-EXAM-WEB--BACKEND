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

module.exports = { refreshSchema };
