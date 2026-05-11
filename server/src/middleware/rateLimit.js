import rateLimit from "express-rate-limit";

import { env } from "../config/env.js";

function buildRateLimiter({ max, message }) {
  return rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (request, response) => {
      response.status(429).json({
        success: false,
        message
      });
    }
  });
}

export const globalRateLimiter = buildRateLimiter({
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: "Too many requests. Please try again later."
});

export const authRateLimiter = buildRateLimiter({
  max: env.AUTH_RATE_LIMIT_MAX_REQUESTS,
  message: "Too many authentication attempts. Please try again later."
});

export const aiRateLimiter = buildRateLimiter({
  max: env.AI_RATE_LIMIT_MAX_REQUESTS,
  message: "Too many AI requests. Please try again shortly."
});
