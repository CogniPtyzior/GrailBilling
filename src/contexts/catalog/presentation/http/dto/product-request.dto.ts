/**
 * Product request DTOs inferred from Zod schemas.
 */
import type { z } from "zod";
import type {
  createProductSchema,
  listProductsQuerySchema
} from "../schemas/product.schema.js";

export type CreateProductRequestDto = z.infer<typeof createProductSchema>;
export type ListProductsRequestDto = z.infer<typeof listProductsQuerySchema>;
