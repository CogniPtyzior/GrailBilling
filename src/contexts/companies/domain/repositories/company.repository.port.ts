/**
 * Command-side Company repository port.
 *
 * Application use cases depend on this contract and not on Mongoose, preserving
 * the hexagonal boundary around the Companies context.
 */
import type { Company } from "../entities/company.entity.js";

export interface CompanyRepositoryPort {
  save(company: Company): Promise<void>;
  findById(id: string): Promise<Company | null>;
}
