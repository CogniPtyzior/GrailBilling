/**
 * Converts Invoice domain objects into query/read models for simple responses.
 */
import { Invoice } from "../../domain/entities/invoice.entity.js";
import type { InvoiceDetailsReadModel } from "../read-models/invoice.read-model.js";

export function invoiceToReadModel(invoice: Invoice): InvoiceDetailsReadModel {
  return {
    id: invoice.id.value,
    reference: invoice.reference?.value,
    status: invoice.status,
    paymentStatus: invoice.paymentStatus,
    creditStatus: invoice.creditStatus,
    customerId: invoice.customerId.value,
    companyId: invoice.companyId.value,
    customerSnapshot: invoice.customerSnapshot,
    companySnapshot: invoice.companySnapshot,
    legalSnapshot: invoice.legalSnapshot,
    description: invoice.description,
    lines: invoice.lines.map((line) => ({
      id: line.id.value,
      label: line.label,
      quantity: line.quantity.value,
      unitPrice: line.unitPrice.amount,
      taxRate: line.taxRate.value,
      totalExcludingTax: line.totalExcludingTax().amount,
      totalTax: line.totalTax().amount,
      totalIncludingTax: line.totalIncludingTax().amount
    })),
    totals: {
      excludingTax: invoice.totalExcludingTax.amount,
      tax: invoice.totalTax.amount,
      includingTax: invoice.totalIncludingTax.amount
    },
    issuedAt: invoice.issuedAt?.toISOString(),
    createdAt: invoice.createdAt.toISOString(),
    updatedAt: invoice.updatedAt.toISOString()
  };
}
