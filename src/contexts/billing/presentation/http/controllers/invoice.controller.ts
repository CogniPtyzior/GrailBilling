/**
 * Invoice HTTP controller maps requests to application use cases.
 */
import type { Request, Response, NextFunction } from "express";
import type {
  ValidatedBodyLocals,
  ValidatedQueryLocals
} from "../../../../../app/middlewares/validation.middleware.js";
import type { CreateInvoiceDraftUseCase } from "../../../application/use-cases/commands/create-invoice-draft.use-case.js";
import type { FinalizeInvoiceUseCase } from "../../../application/use-cases/commands/finalize-invoice.use-case.js";
import type { RegisterPaymentUseCase } from "../../../application/use-cases/commands/register-payment.use-case.js";
import type { GetInvoiceUseCase } from "../../../application/use-cases/queries/get-invoice.use-case.js";
import type { ListInvoicesUseCase } from "../../../application/use-cases/queries/list-invoices.use-case.js";
import type {
  CreateInvoiceRequestDto,
  ListInvoicesRequestDto,
  RegisterPaymentRequestDto
} from "../dto/invoice-request.dto.js";
import {
  toCreateInvoiceDraftCommand,
  toFinalizeInvoiceCommand,
  toInvoiceResponseDto,
  toListInvoicesQuery,
  toListInvoicesResponseDto,
  toRegisterPaymentCommand
} from "../mappers/invoice-http.mapper.js";

export class InvoiceController {
  constructor(
    private readonly createInvoice: CreateInvoiceDraftUseCase,
    private readonly getInvoice: GetInvoiceUseCase,
    private readonly listInvoices: ListInvoicesUseCase,
    private readonly finalizeInvoice: FinalizeInvoiceUseCase,
    private readonly registerPaymentUseCase: RegisterPaymentUseCase
  ) {}

  create = async (
    _req: Request,
    res: Response<unknown, ValidatedBodyLocals<CreateInvoiceRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const invoice = await this.createInvoice.execute(
        toCreateInvoiceDraftCommand(res.locals.validatedBody)
      );
      res.status(201).json(toInvoiceResponseDto(invoice));
    } catch (error) {
      next(error);
    }
  };

  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const invoice = await this.getInvoice.execute(req.params.invoiceId);
      res.status(200).json(toInvoiceResponseDto(invoice));
    } catch (error) {
      next(error);
    }
  };

  finalize = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.finalizeInvoice.execute(toFinalizeInvoiceCommand(req.params.invoiceId));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  registerPayment = async (
    req: Request,
    res: Response<unknown, ValidatedBodyLocals<RegisterPaymentRequestDto>>,
    next: NextFunction
  ) => {
    try {
      await this.registerPaymentUseCase.execute(
        toRegisterPaymentCommand(req.params.invoiceId, res.locals.validatedBody)
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  list = async (
    _req: Request,
    res: Response<unknown, ValidatedQueryLocals<ListInvoicesRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const invoices = await this.listInvoices.execute(
        toListInvoicesQuery(res.locals.validatedQuery)
      );
      res.status(200).json(toListInvoicesResponseDto(invoices));
    } catch (error) {
      next(error);
    }
  };
}
