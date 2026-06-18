/**
 * Functional tests for health, readiness, request correlation and metrics endpoints.
 */
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createExpressApp } from "../../../src/app/express-app.js";
import { metricsRegistry } from "../../../src/shared/infrastructure/observability/metrics-registry.js";
import {
  authHeader,
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "./mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(async () => {
  metricsRegistry.resetForTests();
  await resetTestMongo();
});
afterAll(disconnectTestMongo);

describe("Observability API", () => {
  // Keeps liveness usable by Docker, reverse proxies and humans without authentication.
  it("serves health publicly and returns a generated request id", async () => {
    const response = await request(createExpressApp()).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
    expect(response.header["x-request-id"]).toEqual(expect.any(String));
  });

  // Ensures callers can correlate bad request responses with structured logs.
  it("propagates an incoming request id into malformed JSON errors", async () => {
    const response = await request(createExpressApp())
      .post("/api/auth/token")
      .set("X-Request-Id", "request-from-test")
      .set("Content-Type", "application/json")
      .send('{"username":"demo","password":"demo-password"} trailing');

    expect(response.status).toBe(400);
    expect(response.header["x-request-id"]).toBe("request-from-test");
    expect(response.body.error.requestId).toBe("request-from-test");
  });

  // Verifies readiness distinguishes a live process from an app that has not completed bootstrap.
  it("reports not ready by default until bootstrap completion is explicit", async () => {
    const response = await request(createExpressApp()).get("/ready");

    expect(response.status).toBe(503);
    expect(response.body.status).toBe("not_ready");
    expect(response.body.checks.bootstrap).toBe("pending");
  });

  // Verifies callers can still explicitly model a process whose bootstrap is incomplete.
  it("reports not ready when bootstrap completion is explicitly false", async () => {
    const response = await request(createExpressApp({ bootstrapCompleted: false })).get("/ready");

    expect(response.status).toBe(503);
    expect(response.body.status).toBe("not_ready");
    expect(response.body.checks.bootstrap).toBe("pending");
  });

  // Confirms the ready endpoint is public once MongoDB is connected and bootstrap is complete.
  it.skipIf(!shouldRunMongoTests)(
    "serves readiness publicly when dependencies are ready",
    async () => {
      const response = await request(createExpressApp({ bootstrapCompleted: true })).get("/ready");

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        status: "ready",
        checks: { mongo: "ok", bootstrap: "ok" }
      });
    }
  );

  // Keeps runtime metrics private to administrators.
  it.skipIf(!shouldRunMongoTests)("protects metrics with admin authorization", async () => {
    const app = createExpressApp();
    const demoAuthorization = await authHeader(app, "demo");
    const adminAuthorization = await authHeader(app, "admin");

    const anonymousResponse = await request(app).get("/api/metrics");
    const demoResponse = await request(app)
      .get("/api/metrics")
      .set("Authorization", demoAuthorization);
    const adminResponse = await request(app)
      .get("/api/metrics")
      .set("Authorization", adminAuthorization);

    expect(anonymousResponse.status).toBe(401);
    expect(demoResponse.status).toBe(403);
    expect(adminResponse.status).toBe(200);
    expect(adminResponse.body).toMatchObject({
      http: expect.any(Object),
      auth: expect.any(Object),
      rateLimit: expect.any(Object),
      demoReset: expect.any(Object)
    });
  });
});
