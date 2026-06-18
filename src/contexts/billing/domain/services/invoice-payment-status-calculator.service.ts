/**
 * Domain service calculating the invoice payment status from all payments.
 */
import { Money } from "../../../../shared/domain/value-objects/money.vo.js";
import { Invoice } from "../entities/invoice.entity.js";
import { Payment } from "../entities/payment.entity.js";
import { InvoicePaymentStatus } from "../value-objects/status.js";

export class InvoicePaymentStatusCalculator {
  calculate(invoice: Invoice, payments: Payment[]): InvoicePaymentStatus {
    const paid = Money.sum(payments.filter((payment) => payment.isSucceeded()).map((payment) => payment.amount));
    if (paid.isZero()) return InvoicePaymentStatus.Unpaid;
    if (paid.isLessThan(invoice.totalIncludingTax)) return InvoicePaymentStatus.PartiallyPaid;
    return InvoicePaymentStatus.Paid;
  }
}
