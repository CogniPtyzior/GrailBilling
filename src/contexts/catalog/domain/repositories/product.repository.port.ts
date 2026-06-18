/**
 * Command-side Product repository port for the Catalog context.
 */
import type { Product } from "../entities/product.entity.js";

export interface ProductRepositoryPort {
  save(product: Product): Promise<void>;
  findById(id: string): Promise<Product | null>;
}
