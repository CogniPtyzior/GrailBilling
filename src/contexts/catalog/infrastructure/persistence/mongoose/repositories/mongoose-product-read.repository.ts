/**
 * Query-side Mongoose repository returning Product read models.
 */
import type { ProductReadRepositoryPort } from "../../../../application/ports/product-read-repository.port.js";
import type { ProductReadModel } from "../../../../application/read-models/product.read-model.js";
import { ProductModel } from "../schemas/product.schema.js";

function toReadModel(doc: any): ProductReadModel {
  return {
    id: doc._id,
    name: doc.name,
    description: doc.description,
    unitPrice: doc.unitPrice,
    currency: doc.currency,
    defaultTaxRateId: doc.defaultTaxRateId,
    active: doc.active,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString()
  };
}

export class MongooseProductReadRepository implements ProductReadRepositoryPort {
  /**
   * Finds one product for details endpoints.
   */
  async findById(id: string): Promise<ProductReadModel | null> {
    const doc = await ProductModel.findById(id).lean();
    return doc ? toReadModel(doc) : null;
  }

  /**
   * Applies the small read filter supported by the Catalog demo API.
   */
  async findMany(filter?: { active?: boolean }): Promise<ProductReadModel[]> {
    const query: Record<string, unknown> = {};
    if (filter?.active !== undefined) query.active = filter.active;
    const docs = await ProductModel.find(query).sort({ name: 1 }).lean();
    return docs.map(toReadModel);
  }
}
