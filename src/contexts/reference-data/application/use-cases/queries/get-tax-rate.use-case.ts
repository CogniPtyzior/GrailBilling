/**
 * Reads one tax rate from Reference Data.
 */
import { NotFoundError } from "../../../../../shared/application/errors/not-found.error.js";
import type { TaxRateReadRepositoryPort } from "../../ports/tax-rate-read-repository.port.js";
import type { TaxRateReadModel } from "../../read-models/tax-rate.read-model.js";

export class GetTaxRateUseCase {
  constructor(private readonly taxRates: TaxRateReadRepositoryPort) {}

  /**
   * Keeps the not-found policy consistent with other bounded contexts.
   */
  async execute(id: string): Promise<TaxRateReadModel> {
    const taxRate = await this.taxRates.findById(id);
    if (!taxRate) throw new NotFoundError("TaxRate", id);
    return taxRate;
  }
}
