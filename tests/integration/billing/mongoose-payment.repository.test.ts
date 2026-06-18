/**
 * Integration tests for the Billing payment Mongo adapter.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Money } from "../../../src/shared/domain/value-objects/money.vo.js";
import { ConflictError } from "../../../src/shared/application/errors/conflict.error.js";
import { Payment } from "../../../src/contexts/billing/domain/entities/payment.entity.js";
import { MongoosePaymentRepository } from "../../../src/contexts/billing/infrastructure/persistence/mongoose/repositories/mongoose-payment.repository.js";
import { CompanyId, InvoiceId } from "../../../src/contexts/billing/domain/value-objects/ids.js";
import { PaymentMethod } from "../../../src/contexts/billing/domain/value-objects/status.js";
import { PaymentModel } from "../../../src/contexts/billing/infrastructure/persistence/mongoose/schemas/payment.schema.js";
import {
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "../common/mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

function succeededPayment(invoiceId: string) {
  return Payment.createSucceeded({
    invoiceId: InvoiceId.create(invoiceId),
    companyId: CompanyId.create("company-grail"),
    amount: Money.create(100),
    method: PaymentMethod.BankTransfer,
    paidAt: new Date("2026-06-15T10:00:00.000Z"),
    externalReference: "BANK-TRANSFER-001"
  });
}

describe("MongoosePaymentRepository", () => {
  // Protects payment idempotency: the same bank/provider reference must not be counted twice.
  it.skipIf(!shouldRunMongoTests)("rejects duplicate external references per company", async () => {
    await PaymentModel.syncIndexes();
    const repo = new MongoosePaymentRepository();

    await repo.save(succeededPayment("invoice-1"));

    await expect(repo.save(succeededPayment("invoice-2"))).rejects.toBeInstanceOf(ConflictError);
  });
});
