/**
 * Composition root for the Companies bounded context.
 *
 * This is the only place where concrete Mongoose adapters are wired to
 * application use cases and the HTTP controller.
 */
import { MongooseCompanyReadRepository } from "../../contexts/companies/infrastructure/persistence/mongoose/repositories/mongoose-company-read.repository.js";
import { MongooseCompanyRepository } from "../../contexts/companies/infrastructure/persistence/mongoose/repositories/mongoose-company.repository.js";
import { CompanyController } from "../../contexts/companies/presentation/http/controllers/company.controller.js";
import { CreateCompanyUseCase } from "../../contexts/companies/application/use-cases/commands/create-company.use-case.js";
import { GetCompanyUseCase } from "../../contexts/companies/application/use-cases/queries/get-company.use-case.js";
import { ListCompaniesUseCase } from "../../contexts/companies/application/use-cases/queries/list-companies.use-case.js";

export function createCompanyContainer() {
  const repository = new MongooseCompanyRepository();
  const readRepository = new MongooseCompanyReadRepository();
  return {
    companyController: new CompanyController(
      new CreateCompanyUseCase(repository),
      new GetCompanyUseCase(readRepository),
      new ListCompaniesUseCase(readRepository)
    )
  };
}
