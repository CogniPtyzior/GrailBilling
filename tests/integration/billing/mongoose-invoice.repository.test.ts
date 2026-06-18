/**
 * Integration test verifies Mongo persistence and domain mapping for Billing.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Money } from "../../../src/shared/domain/value-objects/money.vo.js";
import { Invoice } from "../../../src/contexts/billing/domain/entities/invoice.entity.js";
import { InvoiceLine } from "../../../src/contexts/billing/domain/entities/invoice-line.entity.js";
import { MongooseInvoiceRepository } from "../../../src/contexts/billing/infrastructure/persistence/mongoose/repositories/mongoose-invoice.repository.js";
import { CompanyId, CustomerId } from "../../../src/contexts/billing/domain/value-objects/ids.js";
import { Quantity } from "../../../src/contexts/billing/domain/value-objects/quantity.vo.js";
import { TaxRate } from "../../../src/contexts/billing/domain/value-objects/tax-rate.vo.js";
import {
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "../common/mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("MongooseInvoiceRepository", () => {
  // Verifies that the Mongo mapper preserves aggregate identity and calculated totals.
  it.skipIf(!shouldRunMongoTests)("saves and reloads an invoice aggregate", async () => {
    const repo = new MongooseInvoiceRepository();
    const invoice = Invoice.createDraft({
      customerId: CustomerId.create("customer-1"),
      companyId: CompanyId.create("company-1"),
      lines: [InvoiceLine.create({
        label: "API",
        quantity: Quantity.create(1),
        unitPrice: Money.create(500),
        taxRate: TaxRate.create(20)
      })]
    });

    await repo.save(invoice);
    const loaded = await repo.findById(invoice.id);

    expect(loaded?.id.value).toBe(invoice.id.value);
    expect(loaded?.totalIncludingTax.amount).toBe(600);
  });
});
