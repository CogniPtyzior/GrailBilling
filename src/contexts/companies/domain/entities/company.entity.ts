/**
 * Company is the issuing legal entity used by Billing when invoices are issued.
 *
 * The entity stays intentionally small for the demo: it owns only the data that
 * must be snapshotted on invoices, while Billing keeps only its companyId.
 */
export type CompanyProps = {
  id: string;
  name: string;
  legalName: string;
  vatNumber?: string;
  address: {
    line1: string;
    postalCode: string;
    city: string;
    country: string;
  };
  legalMentions: string[];
  createdAt: Date;
  updatedAt: Date;
};

export class Company {
  private constructor(private readonly props: CompanyProps) {}

  /**
   * Creates a new company with timestamps owned by the domain object.
   */
  static create(input: Omit<CompanyProps, "createdAt" | "updatedAt"> & {
    createdAt?: Date;
    updatedAt?: Date;
  }): Company {
    const now = new Date();
    return new Company({
      ...input,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? now
    });
  }

  static restore(props: CompanyProps): Company {
    return new Company(props);
  }

  /**
   * Public getters expose immutable state to application and mapper layers.
   */
  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get legalName(): string { return this.props.legalName; }
  get vatNumber(): string | undefined { return this.props.vatNumber; }
  get address(): CompanyProps["address"] { return this.props.address; }
  get legalMentions(): string[] { return [...this.props.legalMentions]; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
}
