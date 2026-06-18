/**
 * Product response DTOs are the public HTTP contract for Catalog.
 */
import type { ProductReadModel } from "../../../application/read-models/product.read-model.js";

export type ProductResponseDto = ProductReadModel;
export type ListProductsResponseDto = ProductResponseDto[];
