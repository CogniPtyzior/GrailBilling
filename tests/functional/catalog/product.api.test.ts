/**
 * Functional tests for the Catalog product HTTP API.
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

describe("Product API", () => {
  // Covers product creation and the active filter used by catalog selection screens.
  it.skipIf(!shouldRunMongoTests)("creates and filters active products", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app);
    const created = await request(app).post("/api/catalog/products").set("Authorization", authorization).send({
      id: "product-architecture-workshop",
      name: "Architecture workshop",
      unitPrice: 750,
      currency: "EUR",
      active: true
    });
    const listed = await request(app).get("/api/catalog/products?active=true").set("Authorization", authorization);

    expect(created.status).toBe(201);
    expect(listed.status).toBe(200);
    expect(listed.body).toHaveLength(1);
    expect(listed.body[0].id).toBe("product-architecture-workshop");
  });
});
