/**
 * Structured logger facade used by infrastructure without leaking Pino imports.
 */
import pino from "pino";
import { config } from "../config/env.js";

const pinoLogger = pino({
  level: config.observability.logLevel,
  base: undefined
});

export const logger = {
  debug: (message: string, meta?: unknown) => write("debug", message, meta),
  info: (message: string, meta?: unknown) => write("info", message, meta),
  warn: (message: string, meta?: unknown) => write("warn", message, meta),
  error: (message: string, meta?: unknown) => write("error", message, meta)
};

function write(level: "debug" | "info" | "warn" | "error", message: string, meta?: unknown): void {
  if (meta === undefined) {
    pinoLogger[level](message);
    return;
  }

  pinoLogger[level](toLogObject(meta), message);
}

function toLogObject(meta: unknown): Record<string, unknown> {
  if (meta instanceof Error) return { error: serializeError(meta) };
  if (typeof meta === "object" && meta !== null) return meta as Record<string, unknown>;
  return { value: meta };
}

function serializeError(error: Error): Record<string, unknown> {
  return {
    name: error.name,
    message: error.message,
    stack: error.stack
  };
}
