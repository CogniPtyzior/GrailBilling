/**
 * Creates an issuing company through the Companies application boundary.
 */
import crypto from "node:crypto";
import type { CompanyRepositoryPort } from "../../../domain/repositories/company.repository.port.js";
import { Company } from "../../../domain/entities/company.entity.js";
import type { CreateCompanyCommand } from "../../commands/create-company.command.js";
import type { CompanyReadModel } from "../../read-models/company.read-model.js";
import { companyToReadModel } from "../../services/company-read-model.mapper.js";

export class CreateCompanyUseCase {
  constructor(private readonly companies: CompanyRepositoryPort) {}

  /**
   * Builds the domain entity, persists it through the port, then returns a read model.
   */
  async execute(command: CreateCompanyCommand): Promise<CompanyReadModel> {
    const company = Company.create({
      id: command.id ?? crypto.randomUUID(),
      name: command.name,
      legalName: command.legalName,
      vatNumber: command.vatNumber,
      address: command.address,
      legalMentions: command.legalMentions
    });
    await this.companies.save(company);
    return companyToReadModel(company);
  }
}
