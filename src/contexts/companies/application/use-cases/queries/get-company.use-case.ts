/**
 * Reads one company through the query side and normalizes not-found behavior.
 */
import { NotFoundError } from "../../../../../shared/application/errors/not-found.error.js";
import type { CompanyReadRepositoryPort } from "../../ports/company-read-repository.port.js";
import type { CompanyReadModel } from "../../read-models/company.read-model.js";

export class GetCompanyUseCase {
  constructor(private readonly companies: CompanyReadRepositoryPort) {}

  /**
   * Returns a read model rather than a domain entity because HTTP reads do not mutate state.
   */
  async execute(id: string): Promise<CompanyReadModel> {
    const company = await this.companies.findById(id);
    if (!company) throw new NotFoundError("Company", id);
    return company;
  }
}
