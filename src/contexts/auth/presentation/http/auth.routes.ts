/**
 * Auth HTTP routes. Token issuance is public but globally rate limited; user management is admin-only.
 */
import { Router, type RequestHandler } from "express";
import { validateBody } from "../../../../app/middlewares/validation.middleware.js";
import type { AuthController } from "./controllers/auth.controller.js";
import { authTokenSchema, createUserSchema, updateUserSchema } from "./schemas/auth.schema.js";

export function createAuthRoutes(
  controller: AuthController,
  authenticate: RequestHandler,
  requireAdmin: RequestHandler,
  tokenRateLimit: RequestHandler,
  apiRateLimit: RequestHandler
): Router {
  const router = Router();

  router.post("/token", tokenRateLimit, validateBody(authTokenSchema), controller.token);

  router.use(authenticate, apiRateLimit);
  router.get("/users", requireAdmin, controller.listUsers);
  router.post("/users", requireAdmin, validateBody(createUserSchema), controller.createUser);
  router.patch("/users/:userId", requireAdmin, validateBody(updateUserSchema), controller.updateUser);

  return router;
}
