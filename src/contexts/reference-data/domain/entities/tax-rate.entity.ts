/**
 * TaxRate is reference data, not Billing state.
 *
 * Billing invoice lines copy the numeric rate. This entity exists so the demo
 * can expose a realistic source of selectable tax rates without coupling
 * invoice calculations to mutable reference data.
 */
export type TaxRateProps = {
  id: string;
  name: string;
  rate: number;
  country: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export class TaxRate {
  private constructor(private readonly props: TaxRateProps) {}

  /**
   * Creates a tax rate with explicit country and activation state.
   */
  static create(input: Omit<TaxRateProps, "createdAt" | "updatedAt"> & {
    createdAt?: Date;
    updatedAt?: Date;
  }): TaxRate {
    const now = new Date();
    return new TaxRate({
      ...input,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? now
    });
  }

  static restore(props: TaxRateProps): TaxRate {
    return new TaxRate(props);
  }

  /**
   * Value access remains read-only for application and persistence adapters.
   */
  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get rate(): number { return this.props.rate; }
  get country(): string { return this.props.country; }
  get active(): boolean { return this.props.active; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
}
