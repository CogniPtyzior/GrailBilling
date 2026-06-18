/**
 * Maps Product HTTP DTOs to application inputs and read models to responses.
 */
import type { CreateProductCommand } from "../../../application/commands/create-product.command.js";
import type { ProductReadModel } from "../../../application/read-models/product.read-model.js";
import type {
  CreateProductRequestDto,
  ListProductsRequestDto
} from "../dto/product-request.dto.js";
import type { ListProductsResponseDto, ProductResponseDto } from "../dto/product-response.dto.js";

export function toCreateProductCommand(dto: CreateProductRequestDto): CreateProductCommand {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    unitPrice: dto.unitPrice,
    currency: dto.currency,
    defaultTaxRateId: dto.defaultTaxRateId,
    active: dto.active
  };
}

export function toListProductsFilter(dto: ListProductsRequestDto): { active?: boolean } {
  return { active: dto.active };
}

export function toProductResponseDto(readModel: ProductReadModel): ProductResponseDto {
  return { ...readModel };
}

export function toListProductsResponseDto(
  readModels: ProductReadModel[]
): ListProductsResponseDto {
  return readModels.map(toProductResponseDto);
}
