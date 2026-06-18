/**
 * Infrastructure endpoints for liveness, readiness and runtime metrics.
 */
import type { RequestHandler, Router } from "express";
import { Router as createRouter } from "express";
import mongoose from "mongoose";
import { metricsRegistry } from "../../shared/infrastructure/observability/metrics-registry.js";

export function createObservabilityRoutes(input: {
  bootstrapCompleted: boolean;
  requireAdmin: RequestHandler[];
}): Router {
  const router = createRouter();

  router.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  router.get("/ready", (_req, res) => {
    const mongoConnected = mongoose.connection.readyState === 1;
    const ready = mongoConnected && input.bootstrapCompleted;
    res.status(ready ? 200 : 503).json({
      status: ready ? "ready" : "not_ready",
      checks: {
        mongo: mongoConnected ? "ok" : "unavailable",
        bootstrap: input.bootstrapCompleted ? "ok" : "pending"
      }
    });
  });

  router.get("/api/metrics", ...input.requireAdmin, (_req, res) => {
    res.status(200).json(metricsRegistry.snapshot());
  });

  return router;
}
