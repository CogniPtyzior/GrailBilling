/**
 * Rate limiting policies kept close to Express infrastructure configuration.
 */
import { rateLimit } from "express-rate-limit";
import type { Request, RequestHandler } from "express";
import { config } from "../../shared/infrastructure/config/env.js";
import { metricsRegistry } from "../../shared/infrastructure/observability/metrics-registry.js";

const AUTH_TOKEN_GLOBAL_KEY = "auth-token-global";
type RateLimitKeyGenerator = (req: Request) => string;
type RateLimitSkip = (req: Request) => boolean;
const authTokenHits: number[] = [];

export function createTokenRateLimiter(): RequestHandler {
  if (!config.rateLimit.enabled) return (_req, _res, next) => next();

  return (_req, res, next) => {
    const now = Date.now();
    const oldestAllowed = now - config.rateLimit.token.windowMs;
    while (authTokenHits.length > 0 && authTokenHits[0] <= oldestAllowed) authTokenHits.shift();

    if (authTokenHits.length >= config.rateLimit.token.max) {
      if (config.observability.metricsEnabled) metricsRegistry.recordRateLimitHit();
      return res.status(429).json({
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: `Too many token requests for bucket ${AUTH_TOKEN_GLOBAL_KEY}.`
        }
      });
    }

    authTokenHits.push(now);
    return next();
  };
}

export function createApiRateLimiter(): RequestHandler {
  return createLimiter(
    config.rateLimit.api,
    (req) => req.auth?.userId ?? "anonymous",
    shouldBypassAuthenticatedRole
  );
}

export function createSensitiveRateLimiter(): RequestHandler {
  return createLimiter(
    config.rateLimit.sensitive,
    (req) => req.auth?.userId ?? "anonymous",
    shouldBypassAuthenticatedRole
  );
}

function createLimiter(
  policy: { windowMs: number; max: number },
  keyGenerator: RateLimitKeyGenerator,
  skip?: RateLimitSkip
): RequestHandler {
  if (!config.rateLimit.enabled) return (_req, _res, next) => next();

  return rateLimit({
    windowMs: policy.windowMs,
    limit: policy.max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator,
    skip,
    handler: (_req, res) => {
      if (config.observability.metricsEnabled) metricsRegistry.recordRateLimitHit();
      res.status(429).json({
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests."
        }
      });
    }
  });
}

function shouldBypassAuthenticatedRole(req: Request): boolean {
  return Boolean(
    req.auth && (config.rateLimit.bypassRoles as readonly string[]).includes(req.auth.role)
  );
}
