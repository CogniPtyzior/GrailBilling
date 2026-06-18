/**
 * Multi-context functional test: Billing finalization snapshots Customers and Companies data.
 */
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createExpressApp } from "../../../src/app/express-app.js";
import {
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests,
  authHeader
} from "./mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("Billing finalization snapshots", () => {
  // Proves the cross-context contract: Billing freezes Customer and Company data when issuing.
  it.skipIf(!shouldRunMongoTests)("uses real customer and company contexts when issuing an invoice", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);

    await request(app).post("/api/companies").set("Authorization", authorization).send({
      id: "company-grail",
      name: "Grail Billing",
      legalName: "Grail Billing SAS",
      vatNumber: "FR12345678901",
      address: { line1: "1 avenue", postalCode: "75002", city: "Paris", country: "FR" },
      legalMentions: ["Payment due within 30 days."]
    });
    await request(app).post("/api/customers").set("Authorization", authorization).send({
      id: "customer-acme",
      name: "ACME Corporation",
      email: "billing@acme.test",
      billingAddress: { line1: "10 rue Victor Hugo", postalCode: "75001", city: "Paris", country: "FR" }
    });
    const draft = await request(app).post("/api/billing/invoices").set("Authorization", authorization).send({
      customerId: "customer-acme",
      companyId: "company-grail",
      lines: [{ label: "Architecture workshop", quantity: 2, unitPrice: 750, taxRate: 20 }]
    });

    const finalized = await request(app).post(`/api/billing/invoices/${draft.body.id}/finalize`).set("Authorization", authorization);
    const finalizedAgain = await request(app).post(`/api/billing/invoices/${draft.body.id}/finalize`).set("Authorization", authorization);
    const invoice = await request(app).get(`/api/billing/invoices/${draft.body.id}`).set("Authorization", authorization);

    expect(finalized.status).toBe(204);
    expect(finalizedAgain.status).toBe(204);
    expect(invoice.body.customerSnapshot.name).toBe("ACME Corporation");
    expect(invoice.body.companySnapshot.legalName).toBe("Grail Billing SAS");
    expect(invoice.body.legalSnapshot.mentions).toEqual(["Payment due within 30 days."]);
  });
});
