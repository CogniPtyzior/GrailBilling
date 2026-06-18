/**
 * OpenAPI paths for infrastructure observability endpoints.
 */
export const observabilityOpenApiPaths = {
  "/health": {
    get: {
      tags: ["Observability"],
      summary: "Check API liveness",
      description: "Returns a lightweight liveness status when the HTTP process is running.",
      security: [],
      responses: {
        200: {
          description: "API process is alive",
          content: {
            "application/json": {
              example: { status: "ok" }
            }
          }
        }
      }
    }
  },
  "/ready": {
    get: {
      tags: ["Observability"],
      summary: "Check API readiness",
      description:
        "Returns readiness based on MongoDB connectivity and application bootstrap completion.",
      security: [],
      responses: {
        200: {
          description: "API is ready to serve traffic",
          content: {
            "application/json": {
              example: {
                status: "ready",
                checks: { mongo: "ok", bootstrap: "ok" }
              }
            }
          }
        },
        503: {
          description: "API process is alive but not ready",
          content: {
            "application/json": {
              example: {
                status: "not_ready",
                checks: { mongo: "unavailable", bootstrap: "pending" }
              }
            }
          }
        }
      }
    }
  },
  "/api/metrics": {
    get: {
      tags: ["Observability"],
      summary: "Read runtime metrics",
      description:
        "Returns in-memory runtime metrics for the current API process. Requires an admin Bearer token.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Runtime metrics snapshot",
          content: {
            "application/json": {
              example: {
                startedAt: "2026-06-16T20:00:00.000Z",
                uptimeSeconds: 3600,
                http: {
                  requestsTotal: 42,
                  errorsTotal: 1,
                  averageDurationMs: 18,
                  responsesByStatus: { "200": 35, "401": 3, "500": 1 },
                  lastRequestAt: "2026-06-16T21:00:00.000Z"
                },
                auth: {
                  tokensIssuedTotal: 4,
                  invalidCredentialsTotal: 1
                },
                rateLimit: {
                  hitsTotal: 0
                },
                demoReset: {
                  lastRunAt: "2026-06-16T20:30:00.000Z",
                  lastStatus: "success"
                }
              }
            }
          }
        },
        401: { description: "Missing or invalid Bearer token" },
        403: { description: "Authenticated user is not an admin" }
      }
    }
  }
};
