/**
 * Product is catalog reference data used as a starting point for invoice lines.
 *
 * Invoice lines still copy label, price and tax rate values because issued
 * invoices must not change when catalog data changes later.
 */
export type ProductProps = {
  id: string;
  name: string;
  description?: string;
  unitPrice: number;
  currency: "EUR";
  defaultTaxRateId?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export class Product {
  private constructor(private readonly props: ProductProps) {}

  /**
   * Creates catalog data with defaults suitable for the demo API.
   */
  static create(input: Omit<ProductProps, "createdAt" | "updatedAt"> & {
    createdAt?: Date;
    updatedAt?: Date;
  }): Product {
    const now = new Date();
    return new Product({
      ...input,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? now
    });
  }

  static restore(props: ProductProps): Product {
    return new Product(props);
  }

  /**
   * Read-only accessors define the aggregate boundary exposed to adapters.
   */
  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get description(): string | undefined { return this.props.description; }
  get unitPrice(): number { return this.props.unitPrice; }
  get currency(): "EUR" { return this.props.currency; }
  get defaultTaxRateId(): string | undefined { return this.props.defaultTaxRateId; }
  get active(): boolean { return this.props.active; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
}
