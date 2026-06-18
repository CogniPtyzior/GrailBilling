/**
 * Command-side TaxRate repository port for Reference Data.
 */
import type { TaxRate } from "../entities/tax-rate.entity.js";

export interface TaxRateRepositoryPort {
  save(taxRate: TaxRate): Promise<void>;
  findById(id: string): Promise<TaxRate | null>;
}
