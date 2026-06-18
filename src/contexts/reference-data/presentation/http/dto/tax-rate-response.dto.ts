/**
 * Tax rate response DTOs are the public HTTP contract for Reference Data.
 */
import type { TaxRateReadModel } from "../../../application/read-models/tax-rate.read-model.js";

export type TaxRateResponseDto = TaxRateReadModel;
export type ListTaxRatesResponseDto = TaxRateResponseDto[];
