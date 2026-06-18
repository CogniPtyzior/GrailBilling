/**
 * Invoice routes expose the Billing invoice REST contract.
 */
import { Router, type RequestHandler } from "express";
import { validateBody, validateQuery } from "../../../../../app/middlewares/validation.middleware.js";
import type { InvoiceController } from "../controllers/invoice.controller.js";
import {
  createInvoiceSchema,
  listInvoicesQuerySchema,
  registerPaymentSchema
} from "../schemas/create-invoice.schema.js";

export function createInvoiceRoutes(controller: InvoiceController, sensitiveRateLimit?: RequestHandler): Router {
  const router = Router();
  const sensitive = sensitiveRateLimit ?? ((_req, _res, next) => next());
  router.get("/", validateQuery(listInvoicesQuerySchema), controller.list);
  router.post("/", validateBody(createInvoiceSchema), controller.create);
  router.get("/:invoiceId", controller.get);
  router.post("/:invoiceId/finalize", sensitive, controller.finalize);
  router.post(
    "/:invoiceId/payments",
    sensitive,
    validateBody(registerPaymentSchema),
    controller.registerPayment
  );
  return router;
}
