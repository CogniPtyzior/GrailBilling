/**
 * Query-side repository port for tax rate reference data.
 */
import type { TaxRateReadModel } from "../read-models/tax-rate.read-model.js";

export interface TaxRateReadRepositoryPort {
  findById(id: string): Promise<TaxRateReadModel | null>;
  findMany(filter?: { country?: string; active?: boolean }): Promise<TaxRateReadModel[]>;
}
