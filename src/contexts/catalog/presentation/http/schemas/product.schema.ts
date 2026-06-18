/**
 * Zod schemas for Catalog product HTTP inputs.
 */
import { z } from "zod";

// Query params arrive as strings; parse only explicit boolean values.
const queryBooleanSchema = z.enum(["true", "false"]).transform((value) => value === "true");

export const createProductSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  unitPrice: z.number().nonnegative(),
  currency: z.literal("EUR").default("EUR"),
  defaultTaxRateId: z.string().min(1).optional(),
  active: z.boolean().default(true)
});

export const listProductsQuerySchema = z.object({
  active: queryBooleanSchema.optional()
});
