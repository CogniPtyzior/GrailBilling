/**
 * Composition root for the Catalog bounded context.
 */
import { MongooseProductReadRepository } from "../../contexts/catalog/infrastructure/persistence/mongoose/repositories/mongoose-product-read.repository.js";
import { MongooseProductRepository } from "../../contexts/catalog/infrastructure/persistence/mongoose/repositories/mongoose-product.repository.js";
import { ProductController } from "../../contexts/catalog/presentation/http/controllers/product.controller.js";
import { CreateProductUseCase } from "../../contexts/catalog/application/use-cases/commands/create-product.use-case.js";
import { GetProductUseCase } from "../../contexts/catalog/application/use-cases/queries/get-product.use-case.js";
import { ListProductsUseCase } from "../../contexts/catalog/application/use-cases/queries/list-products.use-case.js";

export function createCatalogContainer() {
  const repository = new MongooseProductRepository();
  const readRepository = new MongooseProductReadRepository();
  return {
    productController: new ProductController(
      new CreateProductUseCase(repository),
      new GetProductUseCase(readRepository),
      new ListProductsUseCase(readRepository)
    )
  };
}
