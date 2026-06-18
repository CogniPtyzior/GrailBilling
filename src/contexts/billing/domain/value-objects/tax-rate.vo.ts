/**
 * Tax rate represents a percentage, not a money amount.
 */
import { DomainError } from "../../../../shared/domain/errors/domain-error.js";

export class InvalidTaxRateError extends DomainError {
  constructor() {
    super("INVALID_TAX_RATE", "Tax rate must be between 0 and 100.");
  }
}

export class TaxRate {
  private constructor(public readonly value: number) {}

  static create(value: number): TaxRate {
    if (!Number.isFinite(value) || value < 0 || value > 100) throw new InvalidTaxRateError();
    return new TaxRate(value);
  }
}
