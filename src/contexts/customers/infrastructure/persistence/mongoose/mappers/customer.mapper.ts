/**
 * Mapper translating Customer domain entities to Mongo persistence documents.
 */
import { Customer } from "../../../../domain/entities/customer.entity.js";

export class CustomerMapper {
  /**
   * Serializes customer state for Mongoose update/upsert operations.
   */
  static toPersistence(customer: Customer): Record<string, unknown> {
    return {
      _id: customer.id,
      name: customer.name,
      email: customer.email,
      billingAddress: customer.billingAddress,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt
    };
  }

  /**
   * Rehydrates a Customer entity from a lean Mongo document.
   */
  static toDomain(document: any): Customer {
    return Customer.restore({
      id: document._id,
      name: document.name,
      email: document.email,
      billingAddress: document.billingAddress,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    });
  }
}
