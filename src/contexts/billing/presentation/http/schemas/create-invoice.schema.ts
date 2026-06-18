/**
 * Zod schemas validate HTTP inputs before they reach application use cases.
 */
import { z } from "zod";

export const createInvoiceSchema = z.object({
  customerId: z.string().min(1),
  companyId: z.string().min(1),
  description: z.string().optional(),
  lines: z.array(z.object({
    productId: z.string().min(1).optional(),
    label: z.string().min(1),
    description: z.string().optional(),
    quantity: z.number().positive(),
    unitPrice: z.number().nonnegative(),
    taxRate: z.number().min(0).max(100)
  })).min(1)
});

export const listInvoicesQuerySchema = z.object({
  companyId: z.string().min(1).optional(),
  customerId: z.string().min(1).optional(),
  status: z.enum(["draft", "issued"]).optional(),
  paymentStatus: z.enum(["unpaid", "partially_paid", "paid"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0)
});

export const registerPaymentSchema = z.object({
  amount: z.number().positive(),
  currency: z.literal("EUR").default("EUR"),
  method: z.enum(["bank_transfer", "card", "cash", "other"]),
  paidAt: z.coerce.date().optional(),
  externalReference: z.string().min(1).optional()
});
