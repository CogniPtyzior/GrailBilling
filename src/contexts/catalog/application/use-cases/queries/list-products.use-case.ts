/**
 * Lists catalog products with optional active-state filtering.
 */
import type { ProductReadRepositoryPort } from "../../ports/product-read-repository.port.js";
import type { ProductReadModel } from "../../read-models/product.read-model.js";

export class ListProductsUseCase {
  constructor(private readonly products: ProductReadRepositoryPort) {}

  /**
   * The filter is intentionally small for the architectural demo.
   */
  async execute(filter?: { active?: boolean }): Promise<ProductReadModel[]> {
    return this.products.findMany(filter);
  }
}
