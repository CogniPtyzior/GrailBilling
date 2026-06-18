/**
 * Company response DTOs are the public HTTP contract for this context.
 */
import type { CompanyReadModel } from "../../../application/read-models/company.read-model.js";

export type CompanyResponseDto = CompanyReadModel;
export type ListCompaniesResponseDto = CompanyResponseDto[];
