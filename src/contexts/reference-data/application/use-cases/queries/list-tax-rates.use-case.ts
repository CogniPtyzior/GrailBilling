/**
 * Lists tax rates, typically filtered by country and active state.
 */
import type { TaxRateReadRepositoryPort } from "../../ports/tax-rate-read-repository.port.js";
import type { TaxRateReadModel } from "../../read-models/tax-rate.read-model.js";

export class ListTaxRatesUseCase {
  constructor(private readonly taxRates: TaxRateReadRepositoryPort) {}

  /**
   * Keeps reference-data reads independent from Billing calculations.
   */
  async execute(filter?: { country?: string; active?: boolean }): Promise<TaxRateReadModel[]> {
    return this.taxRates.findMany(filter);
  }
}
