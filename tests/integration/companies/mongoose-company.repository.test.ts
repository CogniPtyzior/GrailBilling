/**
 * Integration tests for the Companies Mongo adapter.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Company } from "../../../src/contexts/companies/domain/entities/company.entity.js";
import { MongooseCompanyRepository } from "../../../src/contexts/companies/infrastructure/persistence/mongoose/repositories/mongoose-company.repository.js";
import {
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "../common/mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("MongooseCompanyRepository", () => {
  // Verifies that issuing company legal data survives a persistence round trip.
  it.skipIf(!shouldRunMongoTests)("saves and reloads issuing company legal data", async () => {
    const repo = new MongooseCompanyRepository();
    await repo.save(Company.create({
      id: "company-grail",
      name: "Grail Billing",
      legalName: "Grail Billing SAS",
      vatNumber: "FR12345678901",
      address: { line1: "1 avenue", postalCode: "75002", city: "Paris", country: "FR" },
      legalMentions: ["Payment due within 30 days."]
    }));

    const company = await repo.findById("company-grail");

    expect(company?.legalName).toBe("Grail Billing SAS");
    expect(company?.legalMentions).toEqual(["Payment due within 30 days."]);
  });
});
