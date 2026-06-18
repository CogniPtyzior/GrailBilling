/**
 * Query-side repository port for product listings and details.
 */
import type { ProductReadModel } from "../read-models/product.read-model.js";

export interface ProductReadRepositoryPort {
  findById(id: string): Promise<ProductReadModel | null>;
  findMany(filter?: { active?: boolean }): Promise<ProductReadModel[]>;
}
