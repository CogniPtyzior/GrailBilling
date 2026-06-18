/**
 * Mapper translating between Payment domain objects and Mongo documents.
 */
import { Money } from "../../../../../../shared/domain/value-objects/money.vo.js";
import { Payment } from "../../../../domain/entities/payment.entity.js";
import { CompanyId, InvoiceId, PaymentId } from "../../../../domain/value-objects/ids.js";

export class PaymentMapper {
  static toPersistence(payment: Payment): Record<string, unknown> {
    return {
      _id: payment.id.value,
      invoiceId: payment.invoiceId.value,
      companyId: payment.companyId.value,
      amount: payment.amount.amount,
      currency: payment.amount.currency,
      method: payment.method,
      status: payment.status,
      paidAt: payment.paidAt,
      externalReference: payment.externalReference,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt
    };
  }

  static toDomain(document: any): Payment {
    return Payment.restore({
      id: PaymentId.create(document._id),
      invoiceId: InvoiceId.create(document.invoiceId),
      companyId: CompanyId.create(document.companyId),
      amount: Money.create(document.amount, document.currency),
      method: document.method,
      status: document.status,
      paidAt: document.paidAt,
      externalReference: document.externalReference,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    });
  }
}
