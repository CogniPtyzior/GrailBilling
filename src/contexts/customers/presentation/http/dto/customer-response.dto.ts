/**
 * Customer response DTOs are the public HTTP contract for this context.
 */
import type { CustomerReadModel } from "../../../application/read-models/customer.read-model.js";

export type CustomerResponseDto = CustomerReadModel;
export type ListCustomersResponseDto = CustomerResponseDto[];
