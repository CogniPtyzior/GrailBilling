/**
 * Billing bounded context route entry point.
 */
import { Router, type RequestHandler } from "express";
import type { InvoiceController } from "./controllers/invoice.controller.js";
import { createInvoiceRoutes } from "./routes/invoice.routes.js";

export function createBillingRoutes(
  controllers: { invoiceController: InvoiceController },
  sensitiveRateLimit?: RequestHandler
): Router {
  const router = Router();
  router.use("/invoices", createInvoiceRoutes(controllers.invoiceController, sensitiveRateLimit));
  return router;
}
