/**
 * Command-side repository port for Payment persistence.
 */
import type { TransactionContext } from "../../../../shared/application/ports/transaction-manager.port.js";
import type { Payment } from "../entities/payment.entity.js";
import type { InvoiceId, PaymentId } from "../value-objects/ids.js";

export interface PaymentRepositoryPort {
  save(payment: Payment, context?: TransactionContext): Promise<void>;
  findById(id: PaymentId): Promise<Payment | null>;
  findManyByInvoiceId(invoiceId: InvoiceId, context?: TransactionContext): Promise<Payment[]>;
}
