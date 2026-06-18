/**
 * Creates a catalog product that may later be copied into invoice lines.
 */
import crypto from "node:crypto";
import { Product } from "../../../domain/entities/product.entity.js";
import type { ProductRepositoryPort } from "../../../domain/repositories/product.repository.port.js";
import type { CreateProductCommand } from "../../commands/create-product.command.js";
import type { ProductReadModel } from "../../read-models/product.read-model.js";
import { productToReadModel } from "../../services/product-read-model.mapper.js";

export class CreateProductUseCase {
  constructor(private readonly products: ProductRepositoryPort) {}

  /**
   * Applies demo defaults such as EUR currency and active=true at the application boundary.
   */
  async execute(command: CreateProductCommand): Promise<ProductReadModel> {
    const product = Product.create({
      id: command.id ?? crypto.randomUUID(),
      name: command.name,
      description: command.description,
      unitPrice: command.unitPrice,
      currency: command.currency ?? "EUR",
      defaultTaxRateId: command.defaultTaxRateId,
      active: command.active ?? true
    });
    await this.products.save(product);
    return productToReadModel(product);
  }
}
