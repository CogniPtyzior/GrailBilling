/**
 * Express authentication and authorization middleware for Bearer JWTs.
 */
import type { RequestHandler } from "express";
import { ForbiddenError } from "../../shared/application/errors/forbidden.error.js";
import { UnauthorizedError } from "../../shared/application/errors/unauthorized.error.js";
import type { AuthPrincipal, TokenServicePort } from "../../contexts/auth/application/ports/token-service.port.js";
import type { UserRole } from "../../contexts/auth/domain/entities/user.entity.js";
import type { UserRepositoryPort } from "../../contexts/auth/domain/repositories/user.repository.port.js";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPrincipal;
    }
  }
}

export function authenticateBearer(tokens: TokenServicePort, users: UserRepositoryPort): RequestHandler {
  return async (req, _res, next) => {
    try {
      const header = req.header("authorization");
      if (!header?.startsWith("Bearer ")) throw new UnauthorizedError();
      const principal = await tokens.verify(header.slice("Bearer ".length));
      const user = await users.findById(principal.userId);
      if (!user || !user.active) throw new UnauthorizedError("INACTIVE_USER", "Authenticated user is inactive.");
      req.auth = { userId: user.id, username: user.username, role: user.role };
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireRole(role: UserRole): RequestHandler {
  return (req, _res, next) => {
    if (req.auth?.role !== role) return next(new ForbiddenError());
    return next();
  };
}
