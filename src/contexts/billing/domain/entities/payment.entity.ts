/**
 * Payment has its own lifecycle and supports partial invoice payments.
 */
import { Money } from "../../../../shared/domain/value-objects/money.vo.js";
import { CompanyId, InvoiceId, PaymentId } from "../value-objects/ids.js";
import { PaymentMethod, PaymentStatus } from "../value-objects/status.js";

export type PaymentProps = {
  id: PaymentId;
  invoiceId: InvoiceId;
  companyId: CompanyId;
  amount: Money;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt?: Date;
  externalReference?: string;
  createdAt: Date;
  updatedAt: Date;
};

export class Payment {
  private constructor(private props: PaymentProps) {}

  static createSucceeded(input: Omit<PaymentProps, "id" | "status" | "createdAt" | "updatedAt">): Payment {
    const now = new Date();
    return new Payment({ ...input, id: PaymentId.create(), status: PaymentStatus.Succeeded, createdAt: now, updatedAt: now });
  }

  static restore(props: PaymentProps): Payment { return new Payment(props); }

  get id(): PaymentId { return this.props.id; }
  get invoiceId(): InvoiceId { return this.props.invoiceId; }
  get companyId(): CompanyId { return this.props.companyId; }
  get amount(): Money { return this.props.amount; }
  get method(): PaymentMethod { return this.props.method; }
  get status(): PaymentStatus { return this.props.status; }
  get paidAt(): Date | undefined { return this.props.paidAt; }
  get externalReference(): string | undefined { return this.props.externalReference; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  isSucceeded(): boolean { return this.status === PaymentStatus.Succeeded; }
}
