/**
 * TaxRate HTTP controller for Reference Data.
 */
import type { NextFunction, Request, Response } from "express";
import type {
  ValidatedBodyLocals,
  ValidatedQueryLocals
} from "../../../../../app/middlewares/validation.middleware.js";
import type { CreateTaxRateUseCase } from "../../../application/use-cases/commands/create-tax-rate.use-case.js";
import type { GetTaxRateUseCase } from "../../../application/use-cases/queries/get-tax-rate.use-case.js";
import type { ListTaxRatesUseCase } from "../../../application/use-cases/queries/list-tax-rates.use-case.js";
import type {
  CreateTaxRateRequestDto,
  ListTaxRatesRequestDto
} from "../dto/tax-rate-request.dto.js";
import {
  toCreateTaxRateCommand,
  toListTaxRatesFilter,
  toListTaxRatesResponseDto,
  toTaxRateResponseDto
} from "../mappers/tax-rate-http.mapper.js";

export class TaxRateController {
  constructor(
    private readonly createTaxRate: CreateTaxRateUseCase,
    private readonly getTaxRate: GetTaxRateUseCase,
    private readonly listTaxRates: ListTaxRatesUseCase
  ) {}

  /**
   * Creates a tax rate from a validated body DTO.
   */
  create = async (
    _req: Request,
    res: Response<unknown, ValidatedBodyLocals<CreateTaxRateRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const taxRate = await this.createTaxRate.execute(
        toCreateTaxRateCommand(res.locals.validatedBody)
      );
      res.status(201).json(toTaxRateResponseDto(taxRate));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Reads one tax rate by route parameter.
   */
  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taxRate = await this.getTaxRate.execute(req.params.taxRateId);
      res.status(200).json(toTaxRateResponseDto(taxRate));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Lists tax rates using validated query filters.
   */
  list = async (
    _req: Request,
    res: Response<unknown, ValidatedQueryLocals<ListTaxRatesRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const taxRates = await this.listTaxRates.execute(
        toListTaxRatesFilter(res.locals.validatedQuery)
      );
      res.status(200).json(toListTaxRatesResponseDto(taxRates));
    } catch (error) {
      next(error);
    }
  };
}
