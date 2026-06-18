/**
 * Converts domain, application and validation errors into JSON HTTP responses.
 */
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { ApplicationError } from "../../shared/application/errors/application-error.js";
import { DomainError } from "../../shared/domain/errors/domain-error.js";
import { logger } from "../../shared/infrastructure/logger/logger.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: { code: "VALIDATION_ERROR", issues: error.issues, requestId: _req.requestId }
    });
  }

  if (error instanceof ApplicationError) {
    return res
      .status(error.statusCode)
      .json({ error: { code: error.code, message: error.message, requestId: _req.requestId } });
  }

  if (error instanceof DomainError) {
    return res
      .status(422)
      .json({ error: { code: error.code, message: error.message, requestId: _req.requestId } });
  }

  if (isHttpClientError(error)) {
    return res.status(error.statusCode).json({
      error: {
        code: error.type === "entity.parse.failed" ? "MALFORMED_JSON" : "BAD_REQUEST",
        message: error.expose ? error.message : "Invalid request.",
        requestId: _req.requestId
      }
    });
  }

  logger.error("Unhandled error", {
    requestId: _req.requestId,
    error: error instanceof Error ? serializeError(error) : error
  });
  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Internal server error.",
      requestId: _req.requestId
    }
  });
};

type HttpClientError = {
  statusCode: number;
  type?: string;
  expose?: boolean;
  message: string;
};

function isHttpClientError(error: unknown): error is HttpClientError {
  if (!(error instanceof Error)) return false;
  const candidate = error as Partial<HttpClientError>;
  return (
    typeof candidate.statusCode === "number" &&
    candidate.statusCode >= 400 &&
    candidate.statusCode < 500
  );
}

function serializeError(error: Error): Record<string, unknown> {
  return {
    name: error.name,
    message: error.message,
    stack: error.stack
  };
}
