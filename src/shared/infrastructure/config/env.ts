/**
 * Centralized infrastructure configuration validated at boot time.
 *
 * Runtime options are grouped by concern so middleware and adapters do not read
 * raw environment variables directly. The legacy `env` export is kept as a
 * compatibility bridge for existing modules while new code should use `config`.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { z } from "zod";

const rawEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(6001),
    MONGODB_URI: z.string().default("mongodb://localhost:27017/grail-billing"),
    MONGO_CONNECT_RETRIES: z.coerce.number().int().min(1).default(30),
    MONGO_CONNECT_RETRY_DELAY_MS: z.coerce.number().int().positive().default(1000),
    CORS_ORIGIN: z.string().default("*"),
    API_BASE_URL: z.string().default("http://localhost:6001"),

    HTTP_TRUST_PROXY: z.string().default("false"),
    HTTP_JSON_BODY_LIMIT: z.string().default("100kb"),
    HTTP_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),

    AUTH_ISSUER: z.string().default("grail-billing"),
    AUTH_AUDIENCE: z.string().default("grail-billing-api"),
    AUTH_JWT_SECRET: z.string().optional(),
    AUTH_JWT_SECRET_FILE: z.string().optional(),
    AUTH_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(14400),
    AUTH_ADMIN_USERNAME: z.string().default("admin"),
    AUTH_ADMIN_PASSWORD: z.string().optional(),
    AUTH_ADMIN_PASSWORD_FILE: z.string().optional(),
    AUTH_DEMO_USERNAME: z.string().default("demo"),
    AUTH_DEMO_PASSWORD: z.string().optional(),
    AUTH_DEMO_PASSWORD_FILE: z.string().optional(),

    RATE_LIMIT_ENABLED: z.string().default("true"),
    RATE_LIMIT_TOKEN_WINDOW_MS: z.coerce.number().int().positive().default(60000),
    RATE_LIMIT_TOKEN_MAX: z.coerce.number().int().positive().default(100),
    RATE_LIMIT_API_WINDOW_MS: z.coerce.number().int().positive().default(60000),
    RATE_LIMIT_API_MAX: z.coerce.number().int().positive().default(300),
    RATE_LIMIT_SENSITIVE_WINDOW_MS: z.coerce.number().int().positive().default(60000),
    RATE_LIMIT_SENSITIVE_MAX: z.coerce.number().int().positive().default(30),

    DEMO_RESET_ENABLED: z.string().default("false"),
    DEMO_RESET_DAILY_TIME: z.string().default("23:50"),

    LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal", "silent"]).optional(),
    HTTP_REQUEST_LOGGING_ENABLED: z.string().default("true"),
    METRICS_ENABLED: z.string().default("true")
  })
  .refine((value) => value.AUTH_ADMIN_USERNAME !== value.AUTH_DEMO_USERNAME, {
    path: ["AUTH_DEMO_USERNAME"],
    message: "AUTH_ADMIN_USERNAME and AUTH_DEMO_USERNAME must be distinct."
  });

const raw = rawEnvSchema.parse(process.env);

function secretValue(name: string, value: string | undefined, file: string | undefined): string {
  if (file) {
    const secret = readFileSync(file, "utf8").trim();
    if (secret) return secret;
    throw new Error(`${name}_FILE must not be empty.`);
  }
  if (value) return value;
  throw new Error(`${name} or ${name}_FILE must be configured.`);
}

function parseTrustProxy(value: string): boolean | number {
  if (value === "true") return true;
  if (value === "false") return false;
  const numeric = Number(value);
  return Number.isInteger(numeric) && numeric >= 0 ? numeric : false;
}

function parseBoolean(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (["true", "1", "yes", "on"].includes(normalized)) return true;
  if (["false", "0", "no", "off"].includes(normalized)) return false;
  throw new Error(`Invalid boolean value "${value}".`);
}

export const config = {
  server: {
    nodeEnv: raw.NODE_ENV,
    port: raw.PORT,
    corsOrigin: raw.CORS_ORIGIN,
    apiBaseUrl: raw.API_BASE_URL
  },
  mongo: {
    uri: raw.MONGODB_URI,
    connectRetries: raw.MONGO_CONNECT_RETRIES,
    connectRetryDelayMs: raw.MONGO_CONNECT_RETRY_DELAY_MS
  },
  http: {
    trustProxy: parseTrustProxy(raw.HTTP_TRUST_PROXY),
    jsonBodyLimit: raw.HTTP_JSON_BODY_LIMIT,
    requestTimeoutMs: raw.HTTP_REQUEST_TIMEOUT_MS
  },
  auth: {
    issuer: raw.AUTH_ISSUER,
    audience: raw.AUTH_AUDIENCE,
    jwtSecret: secretValue("AUTH_JWT_SECRET", raw.AUTH_JWT_SECRET, raw.AUTH_JWT_SECRET_FILE),
    tokenTtlSeconds: raw.AUTH_TOKEN_TTL_SECONDS,
    seededUsers: {
      admin: {
        username: raw.AUTH_ADMIN_USERNAME,
        password: secretValue(
          "AUTH_ADMIN_PASSWORD",
          raw.AUTH_ADMIN_PASSWORD,
          raw.AUTH_ADMIN_PASSWORD_FILE
        )
      },
      demo: {
        username: raw.AUTH_DEMO_USERNAME,
        password: secretValue(
          "AUTH_DEMO_PASSWORD",
          raw.AUTH_DEMO_PASSWORD,
          raw.AUTH_DEMO_PASSWORD_FILE
        )
      }
    }
  },
  rateLimit: {
    enabled: parseBoolean(raw.RATE_LIMIT_ENABLED),
    token: {
      windowMs: raw.RATE_LIMIT_TOKEN_WINDOW_MS,
      max: raw.RATE_LIMIT_TOKEN_MAX
    },
    api: {
      windowMs: raw.RATE_LIMIT_API_WINDOW_MS,
      max: raw.RATE_LIMIT_API_MAX
    },
    sensitive: {
      windowMs: raw.RATE_LIMIT_SENSITIVE_WINDOW_MS,
      max: raw.RATE_LIMIT_SENSITIVE_MAX
    },
    bypassRoles: ["admin"] as const
  },
  demoReset: {
    enabled: parseBoolean(raw.DEMO_RESET_ENABLED),
    dailyTime: raw.DEMO_RESET_DAILY_TIME
  },
  observability: {
    logLevel: raw.LOG_LEVEL ?? (raw.NODE_ENV === "test" ? "silent" : "info"),
    requestLoggingEnabled: parseBoolean(raw.HTTP_REQUEST_LOGGING_ENABLED),
    metricsEnabled: parseBoolean(raw.METRICS_ENABLED)
  }
};

export const env = {
  NODE_ENV: config.server.nodeEnv,
  PORT: config.server.port,
  MONGODB_URI: config.mongo.uri,
  MONGO_CONNECT_RETRIES: config.mongo.connectRetries,
  MONGO_CONNECT_RETRY_DELAY_MS: config.mongo.connectRetryDelayMs,
  CORS_ORIGIN: config.server.corsOrigin,
  API_BASE_URL: config.server.apiBaseUrl
};
