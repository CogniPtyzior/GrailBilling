/**
 * Maps Customer HTTP DTOs to application inputs and read models to responses.
 */
import type { CreateCustomerCommand } from "../../../application/commands/create-customer.command.js";
import type { CustomerReadModel } from "../../../application/read-models/customer.read-model.js";
import type { CreateCustomerRequestDto } from "../dto/customer-request.dto.js";
import type { CustomerResponseDto, ListCustomersResponseDto } from "../dto/customer-response.dto.js";

export function toCreateCustomerCommand(dto: CreateCustomerRequestDto): CreateCustomerCommand {
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
    billingAddress: dto.billingAddress
  };
}

export function toCustomerResponseDto(readModel: CustomerReadModel): CustomerResponseDto {
  return { ...readModel };
}

export function toListCustomersResponseDto(
  readModels: CustomerReadModel[]
): ListCustomersResponseDto {
  return readModels.map(toCustomerResponseDto);
}
