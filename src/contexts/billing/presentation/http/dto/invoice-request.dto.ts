/**
 * HTTP request DTOs inferred from runtime validation schemas.
 */
import type { z } from "zod";
import type {
  createInvoiceSchema,
  listInvoicesQuerySchema,
  registerPaymentSchema
} from "../schemas/create-invoice.schema.js";

export type CreateInvoiceRequestDto = z.infer<typeof createInvoiceSchema>;
export type ListInvoicesRequestDto = z.infer<typeof listInvoicesQuerySchema>;
export type RegisterPaymentRequestDto = z.infer<typeof registerPaymentSchema>;
