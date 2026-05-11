import { ZodError } from "zod";

import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { AppError } from "../utils/AppError.js";

export function notFound(request, response, next) {
  next(new AppError(`Route not found: ${request.originalUrl}`, 404, { code: "ROUTE_NOT_FOUND" }));
}

function normalizeError(error, responseStatusCode) {
  let statusCode = error.statusCode ?? (responseStatusCode !== 200 ? responseStatusCode : 500);
  let message = error.message ?? "Internal server error";
  let code = error.code;
  let details = error.details;

  if (error?.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${error.path}`;
    code = "INVALID_FIELD";
  } else if (error?.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors ?? {})
      .map((entry) => entry.message)
      .join(", ");
    code = "VALIDATION_ERROR";
  } else if (error?.code === 11000) {
    statusCode = 409;
    const duplicateKeys = Object.keys(error.keyPattern ?? error.keyValue ?? {});
    message =
      duplicateKeys.length > 0
        ? `Duplicate value for ${duplicateKeys.join(", ")}`
        : "Duplicate value for a unique field";
    code = "DUPLICATE_VALUE";
  } else if (error?.name === "JsonWebTokenError" || error?.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token";
    code = "INVALID_TOKEN";
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    code = "VALIDATION_ERROR";
    details = error.flatten();
  }

  return { statusCode, message, code, details };
}

export function errorHandler(error, request, response, next) {
  const normalized = normalizeError(error, response.statusCode || 500);
  const log = request.log ?? logger;

  if (normalized.statusCode >= 500) {
    log.error(
      {
        err: error,
        requestId: request.id
      },
      "Unhandled server error"
    );
  } else {
    log.warn(
      {
        err: error,
        requestId: request.id
      },
      "Request failed"
    );
  }

  response.status(normalized.statusCode).json({
    success: false,
    message: normalized.message,
    code: normalized.code,
    details: normalized.details,
    stack: env.NODE_ENV === "production" ? undefined : error.stack
  });
}
