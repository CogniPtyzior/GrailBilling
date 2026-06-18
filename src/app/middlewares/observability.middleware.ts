/**
 * Records lightweight HTTP metrics and structured request completion logs.
 */
import type { RequestHandler } from "express";
import { config } from "../../shared/infrastructure/config/env.js";
import { logger } from "../../shared/infrastructure/logger/logger.js";
import { metricsRegistry } from "../../shared/infrastructure/observability/metrics-registry.js";

export const observabilityMiddleware: RequestHandler = (req, res, next) => {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number((process.hrtime.bigint() - startedAt) / 1_000_000n);
    if (config.observability.metricsEnabled) {
      metricsRegistry.recordHttpRequest({ statusCode: res.statusCode, durationMs });
    }
    if (config.observability.requestLoggingEnabled) {
      logger.info("HTTP request completed.", {
        requestId: req.requestId,
        method: req.method,
        path: req.originalUrl.split("?")[0],
        statusCode: res.statusCode,
        durationMs,
        userId: req.auth?.userId,
        role: req.auth?.role
      });
    }
  });

  next();
};
