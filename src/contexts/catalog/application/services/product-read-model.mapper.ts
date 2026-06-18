/**
 * Converts Product domain entities into application read models.
 */
import type { Product } from "../../domain/entities/product.entity.js";
import type { ProductReadModel } from "../read-models/product.read-model.js";

export function productToReadModel(product: Product): ProductReadModel {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    unitPrice: product.unitPrice,
    currency: product.currency,
    defaultTaxRateId: product.defaultTaxRateId,
    active: product.active,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString()
  };
}
