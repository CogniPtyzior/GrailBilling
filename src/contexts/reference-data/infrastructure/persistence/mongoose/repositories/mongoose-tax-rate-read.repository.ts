/**
 * Query-side Mongoose repository returning TaxRate read models.
 */
import type { TaxRateReadRepositoryPort } from "../../../../application/ports/tax-rate-read-repository.port.js";
import type { TaxRateReadModel } from "../../../../application/read-models/tax-rate.read-model.js";
import { TaxRateModel } from "../schemas/tax-rate.schema.js";

function toReadModel(doc: any): TaxRateReadModel {
  return {
    id: doc._id,
    name: doc.name,
    rate: doc.rate,
    country: doc.country,
    active: doc.active,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString()
  };
}

export class MongooseTaxRateReadRepository implements TaxRateReadRepositoryPort {
  /**
   * Finds one tax rate for details endpoints.
   */
  async findById(id: string): Promise<TaxRateReadModel | null> {
    const doc = await TaxRateModel.findById(id).lean();
    return doc ? toReadModel(doc) : null;
  }

  /**
   * Filters by country and active state for API selection lists.
   */
  async findMany(filter?: { country?: string; active?: boolean }): Promise<TaxRateReadModel[]> {
    const query: Record<string, unknown> = {};
    if (filter?.country) query.country = filter.country;
    if (filter?.active !== undefined) query.active = filter.active;
    const docs = await TaxRateModel.find(query).sort({ country: 1, rate: 1 }).lean();
    return docs.map(toReadModel);
  }
}
