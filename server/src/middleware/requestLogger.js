import pinoHttp from "pino-http";

import { logger } from "../config/logger.js";

export const requestLogger = pinoHttp({
  logger,
  customLogLevel(request, response, error) {
    if (error || response.statusCode >= 500) {
      return "error";
    }

    if (response.statusCode >= 400) {
      return "warn";
    }

    return "info";
  },
  serializers: {
    req(request) {
      return {
        id: request.id,
        method: request.method,
        url: request.url,
        origin: request.headers.origin,
        ip: request.ip
      };
    },
    res(response) {
      return {
        statusCode: response.statusCode
      };
    }
  }
});
