/**
 * Unit tests verify payment business policies without infrastructure.
 */
import { describe, expect, it } from "vitest";
import { Money } from "../../../src/shared/domain/value-objects/money.vo.js";
import { Invoice } from "../../../src/contexts/billing/domain/entities/invoice.entity.js";
import { InvoiceLine } from "../../../src/contexts/billing/domain/entities/invoice-line.entity.js";
import { Payment } from "../../../src/contexts/billing/domain/entities/payment.entity.js";
import { CompanyId, CustomerId } from "../../../src/contexts/billing/domain/value-objects/ids.js";
import { InvoiceReference } from "../../../src/contexts/billing/domain/value-objects/invoice-reference.vo.js";
import { Quantity } from "../../../src/contexts/billing/domain/value-objects/quantity.vo.js";
import { TaxRate } from "../../../src/contexts/billing/domain/value-objects/tax-rate.vo.js";
import { PaymentPolicy } from "../../../src/contexts/billing/domain/services/payment-policy.service.js";
import { PaymentMethod } from "../../../src/contexts/billing/domain/value-objects/status.js";

function issuedInvoice() {
  const invoice = Invoice.createDraft({
    customerId: CustomerId.create("customer-1"),
    companyId: CompanyId.create("company-1"),
    lines: [InvoiceLine.create({
      label: "Audit",
      quantity: Quantity.create(1),
      unitPrice: Money.create(100),
      taxRate: TaxRate.create(20)
    })]
  });

  invoice.finalize({
    reference: InvoiceReference.create("INV-2026-0001"),
    issuedAt: new Date(),
    customerSnapshot: {
      customerId: "customer-1",
      name: "ACME",
      billingAddress: { line1: "A", postalCode: "1", city: "Paris", country: "FR" }
    },
    companySnapshot: {
      companyId: "company-1",
      name: "Grail",
      legalName: "Grail SAS",
      address: { line1: "B", postalCode: "2", city: "Paris", country: "FR" }
    },
    legalSnapshot: { mentions: ["Legal"] }
  });
  return invoice;
}

describe("PaymentPolicy", () => {
  // Guards the payment rule that prevents overpayment beyond the remaining invoice amount.
  it("rejects payments above remaining amount", () => {
    const invoice = issuedInvoice();
    const payment = Payment.createSucceeded({
      invoiceId: invoice.id,
      companyId: invoice.companyId,
      amount: Money.create(121),
      method: PaymentMethod.BankTransfer,
      paidAt: new Date()
    });

    expect(() => new PaymentPolicy().ensureCanRegisterPayment(invoice, [], payment)).toThrow();
  });
});
