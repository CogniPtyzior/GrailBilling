/**
 * Functional tests for the Reference Data tax rate HTTP API.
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

describe("Tax rate API", () => {
  // Covers tax rate creation and country/active filtering for reference-data selection lists.
  it.skipIf(!shouldRunMongoTests)("creates and filters active tax rates by country", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const created = await request(app).post("/api/reference-data/tax-rates").set("Authorization", authorization).send({
      id: "tax-fr-standard-20",
      name: "French standard VAT",
      rate: 20,
      country: "FR",
      active: true
    });
    const listed = await request(app).get("/api/reference-data/tax-rates?country=FR&active=true").set("Authorization", authorization);

    expect(created.status).toBe(201);
    expect(listed.status).toBe(200);
    expect(listed.body).toHaveLength(1);
    expect(listed.body[0].rate).toBe(20);
  });

  // Ensures duplicate reference data keys are exposed as conflicts.
  it.skipIf(!shouldRunMongoTests)("returns conflict when country rate and active state are reused", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const payload = {
      name: "French standard VAT",
      rate: 20,
      country: "FR",
      active: true
    };

    await request(app).post("/api/reference-data/tax-rates").set("Authorization", authorization).send({ id: "tax-1", ...payload });
    const duplicate = await request(app).post("/api/reference-data/tax-rates").set("Authorization", authorization).send({ id: "tax-2", ...payload });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("TAX_RATE_ALREADY_EXISTS");
  });
});
