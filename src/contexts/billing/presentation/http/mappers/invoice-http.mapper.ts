/**
 * Maps HTTP DTOs to application inputs and application read models to HTTP DTOs.
 */
import type { CreateInvoiceDraftCommand } from "../../../application/commands/create-invoice-draft.command.js";
import type { FinalizeInvoiceCommand } from "../../../application/commands/finalize-invoice.command.js";
import type { RegisterPaymentCommand } from "../../../application/commands/register-payment.command.js";
import type { ListInvoicesQuery } from "../../../application/use-cases/queries/list-invoices.use-case.js";
import type { InvoiceDetailsReadModel } from "../../../application/read-models/invoice.read-model.js";
import type {
  CreateInvoiceRequestDto,
  ListInvoicesRequestDto,
  RegisterPaymentRequestDto
} from "../dto/invoice-request.dto.js";
import type { InvoiceResponseDto, ListInvoicesResponseDto } from "../dto/invoice-response.dto.js";

export function toCreateInvoiceDraftCommand(
  dto: CreateInvoiceRequestDto
): CreateInvoiceDraftCommand {
  return {
    customerId: dto.customerId,
    companyId: dto.companyId,
    description: dto.description,
    lines: dto.lines.map((line) => ({
      productId: line.productId,
      label: line.label,
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      taxRate: line.taxRate
    }))
  };
}

export function toListInvoicesQuery(dto: ListInvoicesRequestDto): ListInvoicesQuery {
  return {
    companyId: dto.companyId,
    customerId: dto.customerId,
    status: dto.status,
    paymentStatus: dto.paymentStatus,
    limit: dto.limit,
    offset: dto.offset
  };
}

export function toFinalizeInvoiceCommand(invoiceId: string): FinalizeInvoiceCommand {
  return { invoiceId };
}

export function toRegisterPaymentCommand(
  invoiceId: string,
  dto: RegisterPaymentRequestDto
): RegisterPaymentCommand {
  return {
    invoiceId,
    amount: dto.amount,
    currency: dto.currency,
    method: dto.method,
    paidAt: dto.paidAt,
    externalReference: dto.externalReference
  };
}

export function toInvoiceResponseDto(readModel: InvoiceDetailsReadModel): InvoiceResponseDto {
  return {
    id: readModel.id,
    reference: readModel.reference,
    status: readModel.status,
    paymentStatus: readModel.paymentStatus,
    creditStatus: readModel.creditStatus,
    customerId: readModel.customerId,
    companyId: readModel.companyId,
    customerSnapshot: readModel.customerSnapshot,
    companySnapshot: readModel.companySnapshot,
    legalSnapshot: readModel.legalSnapshot,
    description: readModel.description,
    lines: readModel.lines.map((line) => ({
      id: line.id,
      label: line.label,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      taxRate: line.taxRate,
      totalExcludingTax: line.totalExcludingTax,
      totalTax: line.totalTax,
      totalIncludingTax: line.totalIncludingTax
    })),
    totals: {
      excludingTax: readModel.totals.excludingTax,
      tax: readModel.totals.tax,
      includingTax: readModel.totals.includingTax
    },
    issuedAt: readModel.issuedAt,
    createdAt: readModel.createdAt,
    updatedAt: readModel.updatedAt
  };
}

export function toListInvoicesResponseDto(
  readModels: InvoiceDetailsReadModel[]
): ListInvoicesResponseDto {
  return readModels.map(toInvoiceResponseDto);
}
