/**
 * Converts Customer domain entities into application read models.
 */
import type { Customer } from "../../domain/entities/customer.entity.js";
import type { CustomerReadModel } from "../read-models/customer.read-model.js";

export function customerToReadModel(customer: Customer): CustomerReadModel {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    billingAddress: customer.billingAddress,
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString()
  };
}
