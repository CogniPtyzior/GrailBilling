/**
 * Express routes for Companies.
 *
 * Routes compose validation middleware with controller handlers. The controller
 * receives only validated DTOs through res.locals.
 */
import { Router } from "express";
import { validateBody } from "../../../../app/middlewares/validation.middleware.js";
import type { CompanyController } from "./controllers/company.controller.js";
import { createCompanySchema } from "./schemas/company.schema.js";

export function createCompanyRoutes(controller: CompanyController): Router {
  const router = Router();
  router.get("/", controller.list);
  router.post("/", validateBody(createCompanySchema), controller.create);
  router.get("/:companyId", controller.get);
  return router;
}
