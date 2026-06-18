/**
 * Reads one product from the Catalog query side.
 */
import { NotFoundError } from "../../../../../shared/application/errors/not-found.error.js";
import type { ProductReadRepositoryPort } from "../../ports/product-read-repository.port.js";
import type { ProductReadModel } from "../../read-models/product.read-model.js";

export class GetProductUseCase {
  constructor(private readonly products: ProductReadRepositoryPort) {}

  /**
   * Returns a read model suitable for presentation mapping.
   */
  async execute(id: string): Promise<ProductReadModel> {
    const product = await this.products.findById(id);
    if (!product) throw new NotFoundError("Product", id);
    return product;
  }
}
