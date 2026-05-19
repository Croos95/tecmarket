import { logger } from "../config/logger.js";

export function errorHandler(error, req, res, next) {
  logger.error({ err: error }, "Unhandled product service error");

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Error interno del microservicio de productos",
  });
}
