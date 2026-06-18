/**
 * Lists issuing companies for API and demo workflows.
 */
import type { CompanyReadRepositoryPort } from "../../ports/company-read-repository.port.js";
import type { CompanyReadModel } from "../../read-models/company.read-model.js";

export class ListCompaniesUseCase {
  constructor(private readonly companies: CompanyReadRepositoryPort) {}

  /**
   * Delegates filtering/sorting decisions to the read repository.
   */
  async execute(): Promise<CompanyReadModel[]> {
    return this.companies.findMany();
  }
}
