/**
 * Unit tests for the volatile in-memory metrics registry.
 */
import { beforeEach, describe, expect, it } from "vitest";
import { metricsRegistry } from "../../../src/shared/infrastructure/observability/metrics-registry.js";

describe("metricsRegistry", () => {
  beforeEach(() => metricsRegistry.resetForTests());

  // Verifies the HTTP counters exposed by /api/metrics stay simple and deterministic.
  it("records HTTP totals, status buckets and average duration", () => {
    metricsRegistry.recordHttpRequest({ statusCode: 200, durationMs: 10 });
    metricsRegistry.recordHttpRequest({ statusCode: 500, durationMs: 30 });

    const snapshot = metricsRegistry.snapshot();

    expect(snapshot.http.requestsTotal).toBe(2);
    expect(snapshot.http.errorsTotal).toBe(1);
    expect(snapshot.http.averageDurationMs).toBe(20);
    expect(snapshot.http.responsesByStatus).toEqual({ "200": 1, "500": 1 });
    expect(snapshot.http.lastRequestAt).toEqual(expect.any(String));
  });

  // Keeps auth, rate-limit and reset metrics independent from HTTP request totals.
  it("records auth, rate-limit and demo reset events", () => {
    metricsRegistry.recordTokenIssued();
    metricsRegistry.recordInvalidCredentials();
    metricsRegistry.recordRateLimitHit();
    metricsRegistry.recordDemoReset("success");

    const snapshot = metricsRegistry.snapshot();

    expect(snapshot.auth.tokensIssuedTotal).toBe(1);
    expect(snapshot.auth.invalidCredentialsTotal).toBe(1);
    expect(snapshot.rateLimit.hitsTotal).toBe(1);
    expect(snapshot.demoReset.lastStatus).toBe("success");
    expect(snapshot.demoReset.lastRunAt).toEqual(expect.any(String));
  });
});
