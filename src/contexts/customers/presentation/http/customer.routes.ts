/**
 * Express routes for Customers.
 */
import { Router } from "express";
import { validateBody } from "../../../../app/middlewares/validation.middleware.js";
import type { CustomerController } from "./controllers/customer.controller.js";
import { createCustomerSchema } from "./schemas/customer.schema.js";

export function createCustomerRoutes(controller: CustomerController): Router {
  const router = Router();
  router.get("/", controller.list);
  router.post("/", validateBody(createCustomerSchema), controller.create);
  router.get("/:customerId", controller.get);
  return router;
}
