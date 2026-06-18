/**
 * Integration tests for the Catalog Mongo adapter.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Product } from "../../../src/contexts/catalog/domain/entities/product.entity.js";
import { MongooseProductRepository } from "../../../src/contexts/catalog/infrastructure/persistence/mongoose/repositories/mongoose-product.repository.js";
import {
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "../common/mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("MongooseProductRepository", () => {
  // Verifies that catalog pricing data is persisted without involving Billing.
  it.skipIf(!shouldRunMongoTests)("saves and reloads product pricing data", async () => {
    const repo = new MongooseProductRepository();
    await repo.save(Product.create({
      id: "product-architecture-workshop",
      name: "Architecture workshop",
      unitPrice: 750,
      currency: "EUR",
      defaultTaxRateId: "tax-fr-standard-20",
      active: true
    }));

    const product = await repo.findById("product-architecture-workshop");

    expect(product?.unitPrice).toBe(750);
    expect(product?.defaultTaxRateId).toBe("tax-fr-standard-20");
  });
});
