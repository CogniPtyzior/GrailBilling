/**
 * Quantity protects invoice lines from invalid numeric values.
 */
import { DomainError } from "../../../../shared/domain/errors/domain-error.js";

export class InvalidQuantityError extends DomainError {
  constructor() {
    super("INVALID_QUANTITY", "Quantity must be strictly positive.");
  }
}

export class Quantity {
  private constructor(public readonly value: number) {}

  static create(value: number): Quantity {
    if (!Number.isFinite(value) || value <= 0) throw new InvalidQuantityError();
    return new Quantity(value);
  }
}
