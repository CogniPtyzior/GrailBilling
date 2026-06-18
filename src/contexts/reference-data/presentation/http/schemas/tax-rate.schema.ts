/**
 * Zod schemas for Reference Data tax rate HTTP inputs.
 */
import { z } from "zod";

// Query params arrive as strings; parse only explicit boolean values.
const queryBooleanSchema = z.enum(["true", "false"]).transform((value) => value === "true");

export const createTaxRateSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1),
  rate: z.number().min(0).max(100),
  country: z.string().min(2).max(2),
  active: z.boolean().default(true)
});

export const listTaxRatesQuerySchema = z.object({
  country: z.string().min(2).max(2).optional(),
  active: queryBooleanSchema.optional()
});
