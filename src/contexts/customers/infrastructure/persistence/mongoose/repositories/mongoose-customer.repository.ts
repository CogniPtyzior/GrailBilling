/**
 * Mongoose command-side repository for Customer entities.
 */
import type { Customer } from "../../../../domain/entities/customer.entity.js";
import { ConflictError } from "../../../../../../shared/application/errors/conflict.error.js";
import type { CustomerRepositoryPort } from "../../../../domain/repositories/customer.repository.port.js";
import { CustomerMapper } from "../mappers/customer.mapper.js";
import { CustomerModel } from "../schemas/customer.schema.js";

export class MongooseCustomerRepository implements CustomerRepositoryPort {
  /**
   * Upserts by id to keep local demo seeding repeatable.
   */
  async save(customer: Customer): Promise<void> {
    try {
      if (customer.email) {
        const existing = await CustomerModel.findOne({ email: customer.email }).lean();
        if (existing && existing._id !== customer.id) throw customerConflict();
      }
      await CustomerModel.updateOne(
        { _id: customer.id },
        CustomerMapper.toPersistence(customer),
        { upsert: true }
      );
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw customerConflict();
      }
      throw error;
    }
  }

  /**
   * Loads the domain entity shape for command-side use cases.
   */
  async findById(id: string): Promise<Customer | null> {
    const doc = await CustomerModel.findById(id).lean();
    return doc ? CustomerMapper.toDomain(doc) : null;
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function customerConflict(): ConflictError {
  return new ConflictError(
    "CUSTOMER_ALREADY_EXISTS",
    "A customer with this unique email already exists."
  );
}
