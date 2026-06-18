/**
 * Command-side Customer repository port.
 *
 * It allows customer use cases and cross-context snapshot providers to persist
 * and reload domain entities without leaking infrastructure details.
 */
import type { Customer } from "../entities/customer.entity.js";

export interface CustomerRepositoryPort {
  save(customer: Customer): Promise<void>;
  findById(id: string): Promise<Customer | null>;
}
