/**
 * Mongoose command-side repository for Company entities.
 */
import type { Company } from "../../../../domain/entities/company.entity.js";
import { ConflictError } from "../../../../../../shared/application/errors/conflict.error.js";
import type { CompanyRepositoryPort } from "../../../../domain/repositories/company.repository.port.js";
import { CompanyMapper } from "../mappers/company.mapper.js";
import { CompanyModel } from "../schemas/company.schema.js";

export class MongooseCompanyRepository implements CompanyRepositoryPort {
  /**
   * Upserts by business id so seed scripts and demo calls are idempotent.
   */
  async save(company: Company): Promise<void> {
    try {
      if (company.vatNumber) {
        const existing = await CompanyModel.findOne({ vatNumber: company.vatNumber }).lean();
        if (existing && existing._id !== company.id) throw companyConflict();
      }
      await CompanyModel.updateOne(
        { _id: company.id },
        CompanyMapper.toPersistence(company),
        { upsert: true }
      );
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw companyConflict();
      }
      throw error;
    }
  }

  /**
   * Loads a domain entity for command-side workflows.
   */
  async findById(id: string): Promise<Company | null> {
    const doc = await CompanyModel.findById(id).lean();
    return doc ? CompanyMapper.toDomain(doc) : null;
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function companyConflict(): ConflictError {
  return new ConflictError(
    "COMPANY_ALREADY_EXISTS",
    "A company with this unique legal identifier already exists."
  );
}
