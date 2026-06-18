/**
 * Adds a stable request identifier to each HTTP exchange.
 */
import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";

declare global {
  namespace Express {
    interface Request {
      requestId: string;
    }
  }
}

export const requestIdMiddleware: RequestHandler = (req, res, next) => {
  const incoming = req.header("x-request-id")?.trim();
  req.requestId = incoming || randomUUID();
  res.setHeader("X-Request-Id", req.requestId);
  next();
};
