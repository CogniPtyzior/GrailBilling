/**
 * Integration tests for the Customers Mongo adapter.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Customer } from "../../../src/contexts/customers/domain/entities/customer.entity.js";
import { MongooseCustomerRepository } from "../../../src/contexts/customers/infrastructure/persistence/mongoose/repositories/mongoose-customer.repository.js";
import {
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "../common/mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("MongooseCustomerRepository", () => {
  // Verifies that customer billing identity data survives a persistence round trip.
  it.skipIf(!shouldRunMongoTests)("saves and reloads customer billing identity", async () => {
    const repo = new MongooseCustomerRepository();
    await repo.save(Customer.create({
      id: "customer-acme",
      name: "ACME Corporation",
      email: "billing@acme.test",
      billingAddress: { line1: "10 rue Victor Hugo", postalCode: "75001", city: "Paris", country: "FR" }
    }));

    const customer = await repo.findById("customer-acme");

    expect(customer?.email).toBe("billing@acme.test");
    expect(customer?.billingAddress.city).toBe("Paris");
  });
});
