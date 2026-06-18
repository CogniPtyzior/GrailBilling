/**
 * Mapper translating Company domain entities to Mongo persistence documents.
 */
import { Company } from "../../../../domain/entities/company.entity.js";

export class CompanyMapper {
  /**
   * Serializes domain state without exposing private entity props.
   */
  static toPersistence(company: Company): Record<string, unknown> {
    return {
      _id: company.id,
      name: company.name,
      legalName: company.legalName,
      vatNumber: company.vatNumber,
      address: company.address,
      legalMentions: company.legalMentions,
      createdAt: company.createdAt,
      updatedAt: company.updatedAt
    };
  }

  /**
   * Rehydrates a domain entity from a plain Mongo document.
   */
  static toDomain(document: any): Company {
    return Company.restore({
      id: document._id,
      name: document.name,
      legalName: document.legalName,
      vatNumber: document.vatNumber,
      address: document.address,
      legalMentions: document.legalMentions ?? [],
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    });
  }
}
