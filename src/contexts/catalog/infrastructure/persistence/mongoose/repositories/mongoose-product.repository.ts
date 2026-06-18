/**
 * Mongoose command-side repository for Product entities.
 */
import type { Product } from "../../../../domain/entities/product.entity.js";
import type { ProductRepositoryPort } from "../../../../domain/repositories/product.repository.port.js";
import { ProductMapper } from "../mappers/product.mapper.js";
import { ProductModel } from "../schemas/product.schema.js";

export class MongooseProductRepository implements ProductRepositoryPort {
  /**
   * Persists catalog product state using stable product ids.
   */
  async save(product: Product): Promise<void> {
    await ProductModel.updateOne(
      { _id: product.id },
      ProductMapper.toPersistence(product),
      { upsert: true }
    );
  }

  /**
   * Loads a domain product for command-side workflows.
   */
  async findById(id: string): Promise<Product | null> {
    const doc = await ProductModel.findById(id).lean();
    return doc ? ProductMapper.toDomain(doc) : null;
  }
}
