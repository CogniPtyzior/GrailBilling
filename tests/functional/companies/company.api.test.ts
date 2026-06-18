/**
 * Functional tests for the Companies HTTP API.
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

describe("Company API", () => {
  // Covers the public create/read workflow for issuing company data used by Billing snapshots.
  it.skipIf(!shouldRunMongoTests)("creates and retrieves an issuing company", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const created = await request(app).post("/api/companies").set("Authorization", authorization).send({
      id: "company-grail",
      name: "Grail Billing",
      legalName: "Grail Billing SAS",
      address: { line1: "1 avenue", postalCode: "75002", city: "Paris", country: "FR" },
      legalMentions: ["Payment due within 30 days."]
    });
    const fetched = await request(app).get("/api/companies/company-grail").set("Authorization", authorization);

    expect(created.status).toBe(201);
    expect(fetched.status).toBe(200);
    expect(fetched.body.legalName).toBe("Grail Billing SAS");
  });

  // Ensures unique legal identifiers are exposed as API conflicts, not internal errors.
  it.skipIf(!shouldRunMongoTests)("returns conflict when vat number is reused", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const payload = {
      name: "Grail Billing",
      legalName: "Grail Billing SAS",
      vatNumber: "FR12345678901",
      address: { line1: "1 avenue", postalCode: "75002", city: "Paris", country: "FR" },
      legalMentions: ["Payment due within 30 days."]
    };

    await request(app).post("/api/companies").set("Authorization", authorization).send({ id: "company-1", ...payload });
    const duplicate = await request(app).post("/api/companies").set("Authorization", authorization).send({ id: "company-2", ...payload });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("COMPANY_ALREADY_EXISTS");
  });
});
