/**
 * Express routes for Reference Data tax rates.
 */
import { Router } from "express";
import {
  validateBody,
  validateQuery
} from "../../../../app/middlewares/validation.middleware.js";
import type { TaxRateController } from "./controllers/tax-rate.controller.js";
import {
  createTaxRateSchema,
  listTaxRatesQuerySchema
} from "./schemas/tax-rate.schema.js";

export function createReferenceDataRoutes(controller: TaxRateController): Router {
  const router = Router();
  router.get("/tax-rates", validateQuery(listTaxRatesQuerySchema), controller.list);
  router.post("/tax-rates", validateBody(createTaxRateSchema), controller.create);
  router.get("/tax-rates/:taxRateId", controller.get);
  return router;
}
