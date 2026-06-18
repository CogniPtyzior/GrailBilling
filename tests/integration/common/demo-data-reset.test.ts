/**
 * Integration tests for deterministic demo database resets.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resetDemoData } from "../../../src/shared/infrastructure/database/demo-data-reset.js";
import { MongooseTokenEpochStore } from "../../../src/contexts/auth/infrastructure/persistence/mongoose/repositories/mongoose-token-epoch-store.js";
import { CompanyModel } from "../../../src/contexts/companies/infrastructure/persistence/mongoose/schemas/company.schema.js";
import { CustomerModel } from "../../../src/contexts/customers/infrastructure/persistence/mongoose/schemas/customer.schema.js";
import { InvoiceModel } from "../../../src/contexts/billing/infrastructure/persistence/mongoose/schemas/invoice.schema.js";
import { UserModel } from "../../../src/contexts/auth/infrastructure/persistence/mongoose/schemas/user.schema.js";
import {
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "./mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("demo data reset", () => {
  // Confirms the demo reset removes runtime data and recreates the known seed dataset.
  it.skipIf(!shouldRunMongoTests)(
    "clears existing documents and recreates deterministic seed data",
    async () => {
      await CompanyModel.create({
        _id: "company-runtime",
        name: "Runtime Company",
        legalName: "Runtime Company SAS",
        vatNumber: "FRRUNTIME001",
        address: { line1: "1 runtime street", postalCode: "75000", city: "Paris", country: "FR" },
        legalMentions: []
      });

      await resetDemoData();

      await expect(CompanyModel.findById("company-runtime")).resolves.toBeNull();
      await expect(CompanyModel.findById("company-grail")).resolves.toBeTruthy();
      await expect(CustomerModel.findById("customer-acme")).resolves.toBeTruthy();
      await expect(InvoiceModel.findById("invoice-seed-draft")).resolves.toBeTruthy();
      await expect(InvoiceModel.findById("invoice-seed-issued")).resolves.toBeTruthy();
      await expect(UserModel.findById("user-admin")).resolves.toMatchObject({
        active: true,
        role: "admin"
      });
      await expect(UserModel.findById("user-demo")).resolves.toMatchObject({
        active: true,
        role: "demo"
      });
    }
  );

  // Ensures resets rotate token epoch without deleting the technical invalidation state.
  it.skipIf(!shouldRunMongoTests)("rotates the persisted token epoch during reset", async () => {
    const epochs = new MongooseTokenEpochStore();
    const beforeReset = await epochs.currentEpoch();

    await resetDemoData();

    const afterReset = await epochs.currentEpoch();
    expect(afterReset).not.toBe(beforeReset);
    expect(new Date(afterReset).getTime()).toBeGreaterThan(new Date(beforeReset).getTime());
  });
});
