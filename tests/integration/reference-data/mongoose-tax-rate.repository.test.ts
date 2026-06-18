/**
 * Integration tests for the Reference Data Mongo adapter.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { TaxRate } from "../../../src/contexts/reference-data/domain/entities/tax-rate.entity.js";
import { MongooseTaxRateRepository } from "../../../src/contexts/reference-data/infrastructure/persistence/mongoose/repositories/mongoose-tax-rate.repository.js";
import {
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "../common/mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("MongooseTaxRateRepository", () => {
  // Verifies that tax rate reference data can be persisted and reloaded independently.
  it.skipIf(!shouldRunMongoTests)("saves and reloads tax rate reference data", async () => {
    const repo = new MongooseTaxRateRepository();
    await repo.save(TaxRate.create({
      id: "tax-fr-standard-20",
      name: "French standard VAT",
      rate: 20,
      country: "FR",
      active: true
    }));

    const taxRate = await repo.findById("tax-fr-standard-20");

    expect(taxRate?.rate).toBe(20);
    expect(taxRate?.country).toBe("FR");
  });
});
