/**
 * Customer HTTP controller.
 *
 * The controller keeps HTTP concerns thin and delegates application behavior to
 * use cases.
 */
import type { NextFunction, Request, Response } from "express";
import type { ValidatedBodyLocals } from "../../../../../app/middlewares/validation.middleware.js";
import type { CreateCustomerUseCase } from "../../../application/use-cases/commands/create-customer.use-case.js";
import type { GetCustomerUseCase } from "../../../application/use-cases/queries/get-customer.use-case.js";
import type { ListCustomersUseCase } from "../../../application/use-cases/queries/list-customers.use-case.js";
import type { CreateCustomerRequestDto } from "../dto/customer-request.dto.js";
import {
  toCreateCustomerCommand,
  toCustomerResponseDto,
  toListCustomersResponseDto
} from "../mappers/customer-http.mapper.js";

export class CustomerController {
  constructor(
    private readonly createCustomer: CreateCustomerUseCase,
    private readonly getCustomer: GetCustomerUseCase,
    private readonly listCustomers: ListCustomersUseCase
  ) {}

  /**
   * Creates a customer from a validated request body.
   */
  create = async (
    _req: Request,
    res: Response<unknown, ValidatedBodyLocals<CreateCustomerRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const customer = await this.createCustomer.execute(
        toCreateCustomerCommand(res.locals.validatedBody)
      );
      res.status(201).json(toCustomerResponseDto(customer));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Reads one customer by route parameter.
   */
  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customer = await this.getCustomer.execute(req.params.customerId);
      res.status(200).json(toCustomerResponseDto(customer));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Lists customer billing profiles.
   */
  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const customers = await this.listCustomers.execute();
      res.status(200).json(toListCustomersResponseDto(customers));
    } catch (error) {
      next(error);
    }
  };
}
