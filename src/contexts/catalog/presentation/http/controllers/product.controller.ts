/**
 * Product HTTP controller for the Catalog bounded context.
 */
import type { NextFunction, Request, Response } from "express";
import type {
  ValidatedBodyLocals,
  ValidatedQueryLocals
} from "../../../../../app/middlewares/validation.middleware.js";
import type { CreateProductUseCase } from "../../../application/use-cases/commands/create-product.use-case.js";
import type { GetProductUseCase } from "../../../application/use-cases/queries/get-product.use-case.js";
import type { ListProductsUseCase } from "../../../application/use-cases/queries/list-products.use-case.js";
import type {
  CreateProductRequestDto,
  ListProductsRequestDto
} from "../dto/product-request.dto.js";
import {
  toCreateProductCommand,
  toListProductsFilter,
  toListProductsResponseDto,
  toProductResponseDto
} from "../mappers/product-http.mapper.js";

export class ProductController {
  constructor(
    private readonly createProduct: CreateProductUseCase,
    private readonly getProduct: GetProductUseCase,
    private readonly listProducts: ListProductsUseCase
  ) {}

  /**
   * Creates a product from a validated body DTO.
   */
  create = async (
    _req: Request,
    res: Response<unknown, ValidatedBodyLocals<CreateProductRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const product = await this.createProduct.execute(
        toCreateProductCommand(res.locals.validatedBody)
      );
      res.status(201).json(toProductResponseDto(product));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Reads one product by route parameter.
   */
  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await this.getProduct.execute(req.params.productId);
      res.status(200).json(toProductResponseDto(product));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Lists products using validated query filters.
   */
  list = async (
    _req: Request,
    res: Response<unknown, ValidatedQueryLocals<ListProductsRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const products = await this.listProducts.execute(
        toListProductsFilter(res.locals.validatedQuery)
      );
      res.status(200).json(toListProductsResponseDto(products));
    } catch (error) {
      next(error);
    }
  };
}
