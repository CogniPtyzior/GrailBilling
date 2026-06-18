/**
 * Functional tests exercise Billing HTTP validation and persistence together.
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
} from "../common/mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("Billing invoice API", () => {
  // Covers the public draft creation workflow from HTTP body to persisted invoice response.
  it.skipIf(!shouldRunMongoTests)("creates a draft invoice", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const response = await request(app).post("/api/billing/invoices").set("Authorization", authorization).send({
      customerId: "customer-1",
      companyId: "company-1",
      lines: [{ label: "API", quantity: 1, unitPrice: 100, taxRate: 20 }]
    });

    expect(response.status).toBe(201);
    expect(response.body.totals.includingTax).toBe(120);
  });

  // Ensures invalid query params are rejected by the HTTP adapter before repository access.
  it.skipIf(!shouldRunMongoTests)("rejects invalid list query params before persistence", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const response = await request(app).get("/api/billing/invoices?limit=abc").set("Authorization", authorization);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  // Protects the payment idempotency key from empty values before application code runs.
  it.skipIf(!shouldRunMongoTests)("rejects empty payment external references at the HTTP boundary", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const response = await request(app)
      .post("/api/billing/invoices/invoice-1/payments")
      .set("Authorization", authorization)
      .send({ amount: 10, method: "bank_transfer", externalReference: "" });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});
