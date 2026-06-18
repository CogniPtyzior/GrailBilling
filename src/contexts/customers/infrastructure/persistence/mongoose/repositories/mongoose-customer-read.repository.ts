/**
 * Query-side Mongoose repository returning Customer read models.
 */
import type { CustomerReadRepositoryPort } from "../../../../application/ports/customer-read-repository.port.js";
import type { CustomerReadModel } from "../../../../application/read-models/customer.read-model.js";
import { CustomerModel } from "../schemas/customer.schema.js";

function toReadModel(doc: any): CustomerReadModel {
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email,
    billingAddress: doc.billingAddress,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString()
  };
}

export class MongooseCustomerReadRepository implements CustomerReadRepositoryPort {
  /**
   * Finds one customer profile for HTTP details endpoints.
   */
  async findById(id: string): Promise<CustomerReadModel | null> {
    const doc = await CustomerModel.findById(id).lean();
    return doc ? toReadModel(doc) : null;
  }

  /**
   * Sorts by name for deterministic list responses.
   */
  async findMany(): Promise<CustomerReadModel[]> {
    const docs = await CustomerModel.find().sort({ name: 1 }).lean();
    return docs.map(toReadModel);
  }
}
