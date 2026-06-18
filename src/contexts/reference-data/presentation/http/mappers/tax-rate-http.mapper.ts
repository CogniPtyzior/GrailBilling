/**
 * Maps TaxRate HTTP DTOs to application inputs and read models to responses.
 */
import type { CreateTaxRateCommand } from "../../../application/commands/create-tax-rate.command.js";
import type { TaxRateReadModel } from "../../../application/read-models/tax-rate.read-model.js";
import type {
  CreateTaxRateRequestDto,
  ListTaxRatesRequestDto
} from "../dto/tax-rate-request.dto.js";
import type { ListTaxRatesResponseDto, TaxRateResponseDto } from "../dto/tax-rate-response.dto.js";

export function toCreateTaxRateCommand(dto: CreateTaxRateRequestDto): CreateTaxRateCommand {
  return {
    id: dto.id,
    name: dto.name,
    rate: dto.rate,
    country: dto.country,
    active: dto.active
  };
}

export function toListTaxRatesFilter(
  dto: ListTaxRatesRequestDto
): { country?: string; active?: boolean } {
  return { country: dto.country, active: dto.active };
}

export function toTaxRateResponseDto(readModel: TaxRateReadModel): TaxRateResponseDto {
  return { ...readModel };
}

export function toListTaxRatesResponseDto(
  readModels: TaxRateReadModel[]
): ListTaxRatesResponseDto {
  return readModels.map(toTaxRateResponseDto);
}
