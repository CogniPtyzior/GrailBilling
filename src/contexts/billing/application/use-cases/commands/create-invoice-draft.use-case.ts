/**
 * Creates a draft invoice through the domain factory and repository port.
 */
import { Money } from "../../../../../shared/domain/value-objects/money.vo.js";
import { Invoice } from "../../../domain/entities/invoice.entity.js";
import { InvoiceLine } from "../../../domain/entities/invoice-line.entity.js";
import type { InvoiceRepositoryPort } from "../../../domain/repositories/invoice.repository.port.js";
import { CompanyId, CustomerId, ProductId } from "../../../domain/value-objects/ids.js";
import { Quantity } from "../../../domain/value-objects/quantity.vo.js";
import { TaxRate } from "../../../domain/value-objects/tax-rate.vo.js";
import type { CreateInvoiceDraftCommand } from "../../commands/create-invoice-draft.command.js";
import type { InvoiceDetailsReadModel } from "../../read-models/invoice.read-model.js";
import { invoiceToReadModel } from "../../services/invoice-read-model.mapper.js";

export class CreateInvoiceDraftUseCase {
  constructor(private readonly invoiceRepository: InvoiceRepositoryPort) {}

  async execute(command: CreateInvoiceDraftCommand): Promise<InvoiceDetailsReadModel> {
    const lines = command.lines.map((line) => InvoiceLine.create({
      productId: line.productId ? ProductId.create(line.productId) : undefined,
      label: line.label,
      description: line.description,
      quantity: Quantity.create(line.quantity),
      unitPrice: Money.create(line.unitPrice),
      taxRate: TaxRate.create(line.taxRate)
    }));
    const invoice = Invoice.createDraft({
      customerId: CustomerId.create(command.customerId),
      companyId: CompanyId.create(command.companyId),
      description: command.description,
      lines
    });
    await this.invoiceRepository.save(invoice);
    return invoiceToReadModel(invoice);
  }
}
