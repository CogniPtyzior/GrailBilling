/**
 * Maps Company HTTP DTOs to application inputs and read models to responses.
 */
import type { CreateCompanyCommand } from "../../../application/commands/create-company.command.js";
import type { CompanyReadModel } from "../../../application/read-models/company.read-model.js";
import type { CreateCompanyRequestDto } from "../dto/company-request.dto.js";
import type { CompanyResponseDto, ListCompaniesResponseDto } from "../dto/company-response.dto.js";

export function toCreateCompanyCommand(dto: CreateCompanyRequestDto): CreateCompanyCommand {
  return {
    id: dto.id,
    name: dto.name,
    legalName: dto.legalName,
    vatNumber: dto.vatNumber,
    address: dto.address,
    legalMentions: dto.legalMentions
  };
}

export function toCompanyResponseDto(readModel: CompanyReadModel): CompanyResponseDto {
  return { ...readModel };
}

export function toListCompaniesResponseDto(
  readModels: CompanyReadModel[]
): ListCompaniesResponseDto {
  return readModels.map(toCompanyResponseDto);
}
