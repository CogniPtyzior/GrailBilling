/**
 * Mapper translating between Invoice domain objects and Mongo documents.
 */
import { Money } from "../../../../../../shared/domain/value-objects/money.vo.js";
import { Invoice } from "../../../../domain/entities/invoice.entity.js";
import { InvoiceLine } from "../../../../domain/entities/invoice-line.entity.js";
import { CompanyId, CustomerId, InvoiceId, InvoiceLineId, ProductId } from "../../../../domain/value-objects/ids.js";
import { InvoiceReference } from "../../../../domain/value-objects/invoice-reference.vo.js";
import { Quantity } from "../../../../domain/value-objects/quantity.vo.js";
import { TaxRate } from "../../../../domain/value-objects/tax-rate.vo.js";

export class InvoiceMapper {
  static toPersistence(invoice: Invoice): Record<string, unknown> {
    return {
      _id: invoice.id.value,
      reference: invoice.reference?.value ?? null,
      status: invoice.status,
      paymentStatus: invoice.paymentStatus,
      creditStatus: invoice.creditStatus,
      customerId: invoice.customerId.value,
      companyId: invoice.companyId.value,
      customerSnapshot: invoice.customerSnapshot,
      companySnapshot: invoice.companySnapshot,
      legalSnapshot: invoice.legalSnapshot,
      lines: invoice.lines.map((line) => ({
        _id: line.id.value,
        productId: line.productId?.value,
        label: line.label,
        description: line.description,
        quantity: line.quantity.value,
        unitPrice: line.unitPrice.amount,
        currency: line.unitPrice.currency,
        taxRate: line.taxRate.value
      })),
      totals: {
        excludingTax: invoice.totalExcludingTax.amount,
        tax: invoice.totalTax.amount,
        includingTax: invoice.totalIncludingTax.amount,
        currency: invoice.totalIncludingTax.currency
      },
      description: invoice.description,
      issuedAt: invoice.issuedAt,
      createdAt: invoice.createdAt,
      updatedAt: invoice.updatedAt,
      deletedAt: invoice.deletedAt ?? null
    };
  }

  static toDomain(document: any): Invoice {
    return Invoice.restore({
      id: InvoiceId.create(document._id),
      reference: document.reference ? InvoiceReference.create(document.reference) : undefined,
      status: document.status,
      paymentStatus: document.paymentStatus,
      creditStatus: document.creditStatus,
      customerId: CustomerId.create(document.customerId),
      companyId: CompanyId.create(document.companyId),
      customerSnapshot: document.customerSnapshot,
      companySnapshot: document.companySnapshot,
      legalSnapshot: document.legalSnapshot,
      lines: document.lines.map((line: any) => InvoiceLine.create({
        id: InvoiceLineId.create(line._id),
        productId: line.productId ? ProductId.create(line.productId) : undefined,
        label: line.label,
        description: line.description,
        quantity: Quantity.create(line.quantity),
        unitPrice: Money.create(line.unitPrice, line.currency),
        taxRate: TaxRate.create(line.taxRate)
      })),
      totalExcludingTax: Money.create(document.totals.excludingTax, document.totals.currency),
      totalTax: Money.create(document.totals.tax, document.totals.currency),
      totalIncludingTax: Money.create(document.totals.includingTax, document.totals.currency),
      description: document.description,
      issuedAt: document.issuedAt,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
      deletedAt: document.deletedAt ?? undefined
    });
  }
}
