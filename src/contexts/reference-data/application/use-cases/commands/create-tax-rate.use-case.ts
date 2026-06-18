/**
 * Creates tax rate reference data used by the demo catalog and invoice input.
 */
import crypto from "node:crypto";
import { TaxRate } from "../../../domain/entities/tax-rate.entity.js";
import type { TaxRateRepositoryPort } from "../../../domain/repositories/tax-rate.repository.port.js";
import type { CreateTaxRateCommand } from "../../commands/create-tax-rate.command.js";
import type { TaxRateReadModel } from "../../read-models/tax-rate.read-model.js";
import { taxRateToReadModel } from "../../services/tax-rate-read-model.mapper.js";

export class CreateTaxRateUseCase {
  constructor(private readonly taxRates: TaxRateRepositoryPort) {}

  /**
   * Persists reference data through a port so infrastructure remains replaceable.
   */
  async execute(command: CreateTaxRateCommand): Promise<TaxRateReadModel> {
    const taxRate = TaxRate.create({
      id: command.id ?? crypto.randomUUID(),
      name: command.name,
      rate: command.rate,
      country: command.country,
      active: command.active ?? true
    });
    await this.taxRates.save(taxRate);
    return taxRateToReadModel(taxRate);
  }
}
