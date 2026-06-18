/**
 * Customer is the billing recipient known by the Customers bounded context.
 *
 * Billing references customers by id and receives immutable snapshots only at
 * invoice finalization time, so this entity can evolve independently.
 */
export type CustomerProps = {
  id: string;
  name: string;
  email?: string;
  billingAddress: {
    line1: string;
    postalCode: string;
    city: string;
    country: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

export class Customer {
  private constructor(private readonly props: CustomerProps) {}

  /**
   * Creates a customer profile with domain-owned timestamps.
   */
  static create(input: Omit<CustomerProps, "createdAt" | "updatedAt"> & {
    createdAt?: Date;
    updatedAt?: Date;
  }): Customer {
    const now = new Date();
    return new Customer({
      ...input,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? now
    });
  }

  static restore(props: CustomerProps): Customer {
    return new Customer(props);
  }

  /**
   * Getters keep persistence and presentation layers from mutating props.
   */
  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get email(): string | undefined { return this.props.email; }
  get billingAddress(): CustomerProps["billingAddress"] { return this.props.billingAddress; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
}
