/**
 * Company HTTP controller.
 *
 * It remains an adapter only: validation is handled by middleware, mapping is
 * delegated to HTTP mappers, and business work is delegated to use cases.
 */
import type { NextFunction, Request, Response } from "express";
import type { ValidatedBodyLocals } from "../../../../../app/middlewares/validation.middleware.js";
import type { CreateCompanyUseCase } from "../../../application/use-cases/commands/create-company.use-case.js";
import type { GetCompanyUseCase } from "../../../application/use-cases/queries/get-company.use-case.js";
import type { ListCompaniesUseCase } from "../../../application/use-cases/queries/list-companies.use-case.js";
import type { CreateCompanyRequestDto } from "../dto/company-request.dto.js";
import {
  toCompanyResponseDto,
  toCreateCompanyCommand,
  toListCompaniesResponseDto
} from "../mappers/company-http.mapper.js";

export class CompanyController {
  constructor(
    private readonly createCompany: CreateCompanyUseCase,
    private readonly getCompany: GetCompanyUseCase,
    private readonly listCompanies: ListCompaniesUseCase
  ) {}

  /**
   * Creates a company from a validated request body.
   */
  create = async (
    _req: Request,
    res: Response<unknown, ValidatedBodyLocals<CreateCompanyRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const company = await this.createCompany.execute(
        toCreateCompanyCommand(res.locals.validatedBody)
      );
      res.status(201).json(toCompanyResponseDto(company));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Reads one company by route parameter.
   */
  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const company = await this.getCompany.execute(req.params.companyId);
      res.status(200).json(toCompanyResponseDto(company));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Lists all companies as response DTOs.
   */
  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const companies = await this.listCompanies.execute();
      res.status(200).json(toListCompaniesResponseDto(companies));
    } catch (error) {
      next(error);
    }
  };
}
