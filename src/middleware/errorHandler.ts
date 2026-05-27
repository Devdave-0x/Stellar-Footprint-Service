import { Request, Response, NextFunction } from "express";

import { ResponseEnvelope } from "../types";
import { AppError } from "../utils/AppError";
import { logger } from "../utils/logger";

export function errorHandler(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;
  const message = isAppError ? err.message : "Internal server error";

  // Log unexpected (non-operational) errors with full stack for debugging
  if (!isAppError || !err.isOperational) {
    logger.error({ err }, "Unexpected error");
  }

  const response: ResponseEnvelope = {
    success: false,
    error: message,
  };

  res.status(statusCode).json(response);
}
