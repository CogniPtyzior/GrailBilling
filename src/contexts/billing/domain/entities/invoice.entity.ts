/**
 * Invoice is the aggregate root controlling lines, totals and lifecycle rules.
 */
import { Money } from "../../../../shared/domain/value-objects/money.vo.js";
import { CannotDeleteNonDraftInvoiceError, CannotEditIssuedInvoiceError, InvoiceMustHaveLinesError, MissingInvoiceSnapshotError } from "../errors/invoice.errors.js";
import { InvoiceId, InvoiceLineId, CustomerId, CompanyId } from "../value-objects/ids.js";
import { InvoiceReference } from "../value-objects/invoice-reference.vo.js";
import { CompanySnapshot, CustomerSnapshot, LegalSnapshot } from "../value-objects/snapshots.js";
import { InvoiceCreditStatus, InvoicePaymentStatus, InvoiceStatus } from "../value-objects/status.js";
import { InvoiceLine, UpdateInvoiceLineProps } from "./invoice-line.entity.js";

export type InvoiceProps = {
  id: InvoiceId;
  reference?: InvoiceReference;
  status: InvoiceStatus;
  paymentStatus: InvoicePaymentStatus;
  creditStatus: InvoiceCreditStatus;
  customerId: CustomerId;
  companyId: CompanyId;
  customerSnapshot?: CustomerSnapshot;
  companySnapshot?: CompanySnapshot;
  legalSnapshot?: LegalSnapshot;
  lines: InvoiceLine[];
  totalExcludingTax: Money;
  totalTax: Money;
  totalIncludingTax: Money;
  description?: string;
  issuedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
};

export class Invoice {
  private constructor(private props: InvoiceProps) {}

  static createDraft(input: Pick<InvoiceProps, "customerId" | "companyId" | "lines"> & {
    description?: string;
  }): Invoice {
    const now = new Date();
    const invoice = new Invoice({
      id: InvoiceId.create(),
      status: InvoiceStatus.Draft,
      paymentStatus: InvoicePaymentStatus.Unpaid,
      creditStatus: InvoiceCreditStatus.None,
      totalExcludingTax: Money.zero(),
      totalTax: Money.zero(),
      totalIncludingTax: Money.zero(),
      createdAt: now,
      updatedAt: now,
      ...input
    });
    invoice.ensureHasLines();
    invoice.recalculateTotals();
    return invoice;
  }

  static restore(props: InvoiceProps): Invoice {
    return new Invoice(props);
  }

  get id(): InvoiceId { return this.props.id; }
  get reference(): InvoiceReference | undefined { return this.props.reference; }
  get status(): InvoiceStatus { return this.props.status; }
  get paymentStatus(): InvoicePaymentStatus { return this.props.paymentStatus; }
  get creditStatus(): InvoiceCreditStatus { return this.props.creditStatus; }
  get customerId(): CustomerId { return this.props.customerId; }
  get companyId(): CompanyId { return this.props.companyId; }
  get lines(): InvoiceLine[] { return [...this.props.lines]; }
  get totalIncludingTax(): Money { return this.props.totalIncludingTax; }
  get totalExcludingTax(): Money { return this.props.totalExcludingTax; }
  get totalTax(): Money { return this.props.totalTax; }
  get description(): string | undefined { return this.props.description; }
  get issuedAt(): Date | undefined { return this.props.issuedAt; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
  get deletedAt(): Date | undefined { return this.props.deletedAt; }
  get customerSnapshot(): CustomerSnapshot | undefined { return this.props.customerSnapshot; }
  get companySnapshot(): CompanySnapshot | undefined { return this.props.companySnapshot; }
  get legalSnapshot(): LegalSnapshot | undefined { return this.props.legalSnapshot; }

  updateLine(lineId: InvoiceLineId, changes: UpdateInvoiceLineProps): void {
    this.ensureDraft();
    const line = this.findLineOrThrow(lineId);
    line.update(changes);
    this.recalculateTotals();
    this.touch();
  }

  addLine(line: InvoiceLine): void {
    this.ensureDraft();
    this.props.lines.push(line);
    this.recalculateTotals();
    this.touch();
  }

  removeLine(lineId: InvoiceLineId): void {
    this.ensureDraft();
    this.props.lines = this.props.lines.filter((line) => !line.id.equals(lineId));
    this.ensureHasLines();
    this.recalculateTotals();
    this.touch();
  }

  finalize(input: { reference: InvoiceReference; issuedAt: Date; customerSnapshot: CustomerSnapshot; companySnapshot: CompanySnapshot; legalSnapshot: LegalSnapshot; }): void {
    this.ensureDraft();
    this.ensureHasLines();
    if (!input.customerSnapshot || !input.companySnapshot || !input.legalSnapshot) throw new MissingInvoiceSnapshotError();
    this.props.reference = input.reference;
    this.props.issuedAt = input.issuedAt;
    this.props.customerSnapshot = input.customerSnapshot;
    this.props.companySnapshot = input.companySnapshot;
    this.props.legalSnapshot = input.legalSnapshot;
    this.props.status = InvoiceStatus.Issued;
    this.touch();
  }

  updatePaymentStatus(status: InvoicePaymentStatus): void {
    this.props.paymentStatus = status;
    this.touch();
  }

  deleteDraft(deletedAt: Date): void {
    if (this.status !== InvoiceStatus.Draft) throw new CannotDeleteNonDraftInvoiceError();
    this.props.deletedAt = deletedAt;
    this.touch();
  }

  isDraft(): boolean { return this.status === InvoiceStatus.Draft; }
  isIssued(): boolean { return this.status === InvoiceStatus.Issued; }
  isFullyCredited(): boolean { return this.creditStatus === InvoiceCreditStatus.FullyCredited; }

  private recalculateTotals(): void {
    this.props.totalExcludingTax = Money.sum(this.props.lines.map((line) => line.totalExcludingTax()));
    this.props.totalTax = Money.sum(this.props.lines.map((line) => line.totalTax()));
    this.props.totalIncludingTax = this.props.totalExcludingTax.add(this.props.totalTax);
  }

  private findLineOrThrow(lineId: InvoiceLineId): InvoiceLine {
    const line = this.props.lines.find((current) => current.id.equals(lineId));
    if (!line) throw new InvoiceMustHaveLinesError();
    return line;
  }

  private ensureDraft(): void { if (!this.isDraft()) throw new CannotEditIssuedInvoiceError(); }
  private ensureHasLines(): void { if (this.props.lines.length === 0) throw new InvoiceMustHaveLinesError(); }
  private touch(): void { this.props.updatedAt = new Date(); }
}
