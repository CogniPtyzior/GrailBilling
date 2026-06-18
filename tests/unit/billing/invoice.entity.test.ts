/**
 * Unit tests focus on pure Invoice aggregate rules.
 */
import { describe, expect, it } from "vitest";
import { Money } from "../../../src/shared/domain/value-objects/money.vo.js";
import { Invoice } from "../../../src/contexts/billing/domain/entities/invoice.entity.js";
import { InvoiceLine } from "../../../src/contexts/billing/domain/entities/invoice-line.entity.js";
import { CompanyId, CustomerId } from "../../../src/contexts/billing/domain/value-objects/ids.js";
import { InvoiceReference } from "../../../src/contexts/billing/domain/value-objects/invoice-reference.vo.js";
import { Quantity } from "../../../src/contexts/billing/domain/value-objects/quantity.vo.js";
import { TaxRate } from "../../../src/contexts/billing/domain/value-objects/tax-rate.vo.js";
import { InvoiceStatus } from "../../../src/contexts/billing/domain/value-objects/status.js";

function draftInvoice() {
  return Invoice.createDraft({
    customerId: CustomerId.create("customer-1"),
    companyId: CompanyId.create("company-1"),
    lines: [InvoiceLine.create({
      label: "Development",
      quantity: Quantity.create(2),
      unitPrice: Money.create(100),
      taxRate: TaxRate.create(20)
    })]
  });
}

describe("Invoice", () => {
  // Protects the core invoice invariant: totals are derived from lines, not trusted from input.
  it("calculates totals from lines", () => {
    const invoice = draftInvoice();

    expect(invoice.totalExcludingTax.amount).toBe(200);
    expect(invoice.totalTax.amount).toBe(40);
    expect(invoice.totalIncludingTax.amount).toBe(240);
  });

  // Verifies the state transition from draft to issued and the presence of historical snapshots.
  it("finalizes with immutable snapshots and reference", () => {
    const invoice = draftInvoice();

    invoice.finalize({
      reference: InvoiceReference.create("INV-2026-0001"),
      issuedAt: new Date("2026-06-15"),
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
      legalSnapshot: { mentions: ["Due within 30 days"] }
    });

    expect(invoice.status).toBe(InvoiceStatus.Issued);
    expect(invoice.reference?.value).toBe("INV-2026-0001");
    expect(invoice.customerSnapshot?.name).toBe("ACME");
  });

  // Ensures issued invoices become immutable; later corrections must use billing workflows such as credits.
  it("rejects edits once issued", () => {
    const invoice = draftInvoice();

    invoice.finalize({
      reference: InvoiceReference.create("INV-2026-0001"),
      issuedAt: new Date("2026-06-15"),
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

    expect(() => invoice.addLine(InvoiceLine.create({
      label: "Extra",
      quantity: Quantity.create(1),
      unitPrice: Money.create(50),
      taxRate: TaxRate.create(20)
    }))).toThrow();
  });
});
