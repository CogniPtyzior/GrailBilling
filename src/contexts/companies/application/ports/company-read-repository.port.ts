/**
 * Query-side repository port for Company read models.
 */
import type { CompanyReadModel } from "../read-models/company.read-model.js";

export interface CompanyReadRepositoryPort {
  findById(id: string): Promise<CompanyReadModel | null>;
  findMany(): Promise<CompanyReadModel[]>;
}
