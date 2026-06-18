/**
 * Query-side repository port for Customer read models.
 */
import type { CustomerReadModel } from "../read-models/customer.read-model.js";

export interface CustomerReadRepositoryPort {
  findById(id: string): Promise<CustomerReadModel | null>;
  findMany(): Promise<CustomerReadModel[]>;
}
