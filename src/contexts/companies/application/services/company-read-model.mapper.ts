/**
 * Converts Company domain entities into application read models.
 */
import type { Company } from "../../domain/entities/company.entity.js";
import type { CompanyReadModel } from "../read-models/company.read-model.js";

export function companyToReadModel(company: Company): CompanyReadModel {
  return {
    id: company.id,
    name: company.name,
    legalName: company.legalName,
    vatNumber: company.vatNumber,
    address: company.address,
    legalMentions: company.legalMentions,
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString()
  };
}
