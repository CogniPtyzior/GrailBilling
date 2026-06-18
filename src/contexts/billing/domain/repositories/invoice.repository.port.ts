/**
 * Command-side repository port for Invoice aggregate persistence.
 */
import type { TransactionContext } from "../../../../shared/application/ports/transaction-manager.port.js";
import type { Invoice } from "../entities/invoice.entity.js";
import type { CompanyId, CustomerId, InvoiceId } from "../value-objects/ids.js";
import type { InvoiceReference } from "../value-objects/invoice-reference.vo.js";
import type { InvoicePaymentStatus, InvoiceStatus } from "../value-objects/status.js";

export type InvoiceFilter = {
  companyId?: CompanyId;
  customerId?: CustomerId;
  status?: InvoiceStatus;
  paymentStatus?: InvoicePaymentStatus;
  includeDeleted?: boolean;
  limit?: number;
  offset?: number;
};

export interface InvoiceRepositoryPort {
  save(invoice: Invoice, context?: TransactionContext): Promise<void>;
  saveIssuedIfDraft(invoice: Invoice, context?: TransactionContext): Promise<boolean>;
  findById(id: InvoiceId, context?: TransactionContext): Promise<Invoice | null>;
  findByReference(reference: InvoiceReference): Promise<Invoice | null>;
  findMany(filter: InvoiceFilter): Promise<Invoice[]>;
  existsByReference(reference: InvoiceReference): Promise<boolean>;
}
