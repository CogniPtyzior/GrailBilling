/**
 * Money value object with basic arithmetic and currency consistency checks.
 */
import { DomainError } from "../errors/domain-error.js";

export class InvalidMoneyError extends DomainError {
  constructor(message = "Money amount must be a non-negative number.") {
    super("INVALID_MONEY", message);
  }
}

export class Money {
  private constructor(
    public readonly amount: number,
    public readonly currency: string
  ) {}

  static create(amount: number, currency = "EUR"): Money {
    if (!Number.isFinite(amount) || amount < 0) throw new InvalidMoneyError();
    return new Money(Math.round(amount * 100) / 100, currency);
  }

  static zero(currency = "EUR"): Money {
    return new Money(0, currency);
  }

  static sum(values: Money[], currency = "EUR"): Money {
    return values.reduce((total, value) => total.add(value), Money.zero(currency));
  }

  add(other: Money): Money {
    this.ensureSameCurrency(other);
    return Money.create(this.amount + other.amount, this.currency);
  }

  subtract(other: Money): Money {
    this.ensureSameCurrency(other);
    if (other.amount > this.amount) throw new InvalidMoneyError("Money cannot become negative.");
    return Money.create(this.amount - other.amount, this.currency);
  }

  isZero(): boolean {
    return this.amount === 0;
  }

  isLessThan(other: Money): boolean {
    this.ensureSameCurrency(other);
    return this.amount < other.amount;
  }

  isGreaterThan(other: Money): boolean {
    this.ensureSameCurrency(other);
    return this.amount > other.amount;
  }

  private ensureSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new InvalidMoneyError("Money currencies must match.");
    }
  }
}
