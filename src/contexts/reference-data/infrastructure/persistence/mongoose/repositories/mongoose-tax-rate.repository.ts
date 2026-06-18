/**
 * Mongoose command-side repository for TaxRate reference entities.
 */
import type { TaxRate } from "../../../../domain/entities/tax-rate.entity.js";
import { ConflictError } from "../../../../../../shared/application/errors/conflict.error.js";
import type { TaxRateRepositoryPort } from "../../../../domain/repositories/tax-rate.repository.port.js";
import { TaxRateMapper } from "../mappers/tax-rate.mapper.js";
import { TaxRateModel } from "../schemas/tax-rate.schema.js";

export class MongooseTaxRateRepository implements TaxRateRepositoryPort {
  /**
   * Upserts reference data so scripts can be run repeatedly.
   */
  async save(taxRate: TaxRate): Promise<void> {
    try {
      const existing = await TaxRateModel.findOne({
        country: taxRate.country,
        rate: taxRate.rate,
        active: taxRate.active
      }).lean();
      if (existing && existing._id !== taxRate.id) throw taxRateConflict();
      await TaxRateModel.updateOne(
        { _id: taxRate.id },
        TaxRateMapper.toPersistence(taxRate),
        { upsert: true }
      );
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw taxRateConflict();
      }
      throw error;
    }
  }

  /**
   * Loads a domain tax rate for command-side workflows.
   */
  async findById(id: string): Promise<TaxRate | null> {
    const doc = await TaxRateModel.findById(id).lean();
    return doc ? TaxRateMapper.toDomain(doc) : null;
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function taxRateConflict(): ConflictError {
  return new ConflictError(
    "TAX_RATE_ALREADY_EXISTS",
    "A tax rate with this country, rate and active state already exists."
  );
}
