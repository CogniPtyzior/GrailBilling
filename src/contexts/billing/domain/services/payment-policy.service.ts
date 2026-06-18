/**
 * Payment policy protects invoices from invalid or excessive payments.
 */
import { DomainError } from "../../../../shared/domain/errors/domain-error.js";
import { Money } from "../../../../shared/domain/value-objects/money.vo.js";
import { Invoice } from "../entities/invoice.entity.js";
import { Payment } from "../entities/payment.entity.js";

export class PaymentAmountExceedsRemainingAmountError extends DomainError {
  constructor() { super("PAYMENT_AMOUNT_EXCEEDS_REMAINING", "Payment exceeds remaining amount."); }
}

export class CannotPayInvoiceError extends DomainError {
  constructor() { super("CANNOT_PAY_INVOICE", "Only issued and non-credited invoices can be paid."); }
}

export class PaymentPolicy {
  ensureCanRegisterPayment(invoice: Invoice, existingPayments: Payment[], newPayment: Payment): void {
    if (!invoice.isIssued() || invoice.isFullyCredited()) throw new CannotPayInvoiceError();
    const counted = existingPayments.filter((payment) => payment.isSucceeded());
    const alreadyPaid = Money.sum(counted.map((payment) => payment.amount));
    const remaining = invoice.totalIncludingTax.subtract(alreadyPaid);
    if (newPayment.amount.isGreaterThan(remaining)) throw new PaymentAmountExceedsRemainingAmountError();
  }
}
