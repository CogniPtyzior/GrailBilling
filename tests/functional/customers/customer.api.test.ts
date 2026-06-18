/**
 * Functional tests for the Customers HTTP API.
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

describe("Customer API", () => {
  // Covers the public create/read workflow for customer data used by Billing snapshots.
  it.skipIf(!shouldRunMongoTests)("creates and retrieves a customer billing profile", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const created = await request(app).post("/api/customers").set("Authorization", authorization).send({
      id: "customer-acme",
      name: "ACME Corporation",
      email: "billing@acme.test",
      billingAddress: { line1: "10 rue Victor Hugo", postalCode: "75001", city: "Paris", country: "FR" }
    });
    const fetched = await request(app).get("/api/customers/customer-acme").set("Authorization", authorization);

    expect(created.status).toBe(201);
    expect(fetched.status).toBe(200);
    expect(fetched.body.billingAddress.country).toBe("FR");
  });

  // Ensures unique customer emails are surfaced as application conflicts.
  it.skipIf(!shouldRunMongoTests)("returns conflict when email is reused", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const payload = {
      name: "ACME Corporation",
      email: "billing@acme.test",
      billingAddress: { line1: "10 rue Victor Hugo", postalCode: "75001", city: "Paris", country: "FR" }
    };

    await request(app).post("/api/customers").set("Authorization", authorization).send({ id: "customer-1", ...payload });
    const duplicate = await request(app).post("/api/customers").set("Authorization", authorization).send({ id: "customer-2", ...payload });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("CUSTOMER_ALREADY_EXISTS");
  });
});
