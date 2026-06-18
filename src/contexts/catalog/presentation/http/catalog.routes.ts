/**
 * Express routes for Catalog products.
 */
import { Router } from "express";
import {
  validateBody,
  validateQuery
} from "../../../../app/middlewares/validation.middleware.js";
import type { ProductController } from "./controllers/product.controller.js";
import { createProductSchema, listProductsQuerySchema } from "./schemas/product.schema.js";

export function createCatalogRoutes(controller: ProductController): Router {
  const router = Router();
  router.get("/products", validateQuery(listProductsQuerySchema), controller.list);
  router.post("/products", validateBody(createProductSchema), controller.create);
  router.get("/products/:productId", controller.get);
  return router;
}
