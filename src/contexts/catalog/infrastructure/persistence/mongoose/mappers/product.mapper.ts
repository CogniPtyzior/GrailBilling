/**
 * Mapper translating Product domain entities to Mongo persistence documents.
 */
import { Product } from "../../../../domain/entities/product.entity.js";

export class ProductMapper {
  /**
   * Serializes product reference data for persistence.
   */
  static toPersistence(product: Product): Record<string, unknown> {
    return {
      _id: product.id,
      name: product.name,
      description: product.description,
      unitPrice: product.unitPrice,
      currency: product.currency,
      defaultTaxRateId: product.defaultTaxRateId,
      active: product.active,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    };
  }

  /**
   * Rehydrates Product from a lean Mongo document.
   */
  static toDomain(document: any): Product {
    return Product.restore({
      id: document._id,
      name: document.name,
      description: document.description,
      unitPrice: document.unitPrice,
      currency: document.currency,
      defaultTaxRateId: document.defaultTaxRateId,
      active: document.active,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    });
  }
}
