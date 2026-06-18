/**
 * Tax rate request DTOs inferred from Zod schemas.
 */
import type { z } from "zod";
import type {
  createTaxRateSchema,
  listTaxRatesQuerySchema
} from "../schemas/tax-rate.schema.js";

export type CreateTaxRateRequestDto = z.infer<typeof createTaxRateSchema>;
export type ListTaxRatesRequestDto = z.infer<typeof listTaxRatesQuerySchema>;
