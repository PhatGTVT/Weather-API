import { rateLimit } from "express-rate-limit";
import { config } from "./config.js";

export const weatherLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_SECONDS * 1000,
  limit: config.RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: {
        code: "RATE_LIMITED",
        message: "Bạn gọi quá nhiều, vui lòng thử lại sau",
      },
    });
  },
});
