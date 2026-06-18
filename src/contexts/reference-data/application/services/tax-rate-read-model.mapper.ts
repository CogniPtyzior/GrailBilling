/**
 * Converts TaxRate domain entities into application read models.
 */
import type { TaxRate } from "../../domain/entities/tax-rate.entity.js";
import type { TaxRateReadModel } from "../read-models/tax-rate.read-model.js";

export function taxRateToReadModel(taxRate: TaxRate): TaxRateReadModel {
  return {
    id: taxRate.id,
    name: taxRate.name,
    rate: taxRate.rate,
    country: taxRate.country,
    active: taxRate.active,
    createdAt: taxRate.createdAt.toISOString(),
    updatedAt: taxRate.updatedAt.toISOString()
  };
}
