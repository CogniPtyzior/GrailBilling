/**
 * In-memory runtime metrics for the single-process demo API.
 */
export type DemoResetStatus = "success" | "failure";

export type MetricsSnapshot = {
  startedAt: string;
  uptimeSeconds: number;
  http: {
    requestsTotal: number;
    errorsTotal: number;
    averageDurationMs: number;
    responsesByStatus: Record<string, number>;
    lastRequestAt: string | null;
  };
  auth: {
    tokensIssuedTotal: number;
    invalidCredentialsTotal: number;
  };
  rateLimit: {
    hitsTotal: number;
  };
  demoReset: {
    lastRunAt: string | null;
    lastStatus: DemoResetStatus | null;
  };
};

const startedAt = new Date();
let requestsTotal = 0;
let errorsTotal = 0;
let durationMsTotal = 0;
let lastRequestAt: Date | null = null;
let tokensIssuedTotal = 0;
let invalidCredentialsTotal = 0;
let rateLimitHitsTotal = 0;
let demoResetLastRunAt: Date | null = null;
let demoResetLastStatus: DemoResetStatus | null = null;
const responsesByStatus = new Map<number, number>();

export const metricsRegistry = {
  recordHttpRequest(input: { statusCode: number; durationMs: number }): void {
    requestsTotal += 1;
    durationMsTotal += input.durationMs;
    lastRequestAt = new Date();
    responsesByStatus.set(input.statusCode, (responsesByStatus.get(input.statusCode) ?? 0) + 1);
    if (input.statusCode >= 500) errorsTotal += 1;
  },

  recordTokenIssued(): void {
    tokensIssuedTotal += 1;
  },

  recordInvalidCredentials(): void {
    invalidCredentialsTotal += 1;
  },

  recordRateLimitHit(): void {
    rateLimitHitsTotal += 1;
  },

  recordDemoReset(status: DemoResetStatus): void {
    demoResetLastRunAt = new Date();
    demoResetLastStatus = status;
  },

  snapshot(): MetricsSnapshot {
    return {
      startedAt: startedAt.toISOString(),
      uptimeSeconds: Math.floor((Date.now() - startedAt.getTime()) / 1000),
      http: {
        requestsTotal,
        errorsTotal,
        averageDurationMs: requestsTotal === 0 ? 0 : Math.round(durationMsTotal / requestsTotal),
        responsesByStatus: Object.fromEntries(
          [...responsesByStatus.entries()].map(([status, count]) => [String(status), count])
        ),
        lastRequestAt: lastRequestAt?.toISOString() ?? null
      },
      auth: {
        tokensIssuedTotal,
        invalidCredentialsTotal
      },
      rateLimit: {
        hitsTotal: rateLimitHitsTotal
      },
      demoReset: {
        lastRunAt: demoResetLastRunAt?.toISOString() ?? null,
        lastStatus: demoResetLastStatus
      }
    };
  },

  resetForTests(): void {
    requestsTotal = 0;
    errorsTotal = 0;
    durationMsTotal = 0;
    lastRequestAt = null;
    tokensIssuedTotal = 0;
    invalidCredentialsTotal = 0;
    rateLimitHitsTotal = 0;
    demoResetLastRunAt = null;
    demoResetLastStatus = null;
    responsesByStatus.clear();
  }
};
