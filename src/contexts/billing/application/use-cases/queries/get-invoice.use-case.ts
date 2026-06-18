/**
 * Reads invoice details through the query-side repository.
 */
import { NotFoundError } from "../../../../../shared/application/errors/not-found.error.js";
import type { InvoiceReadRepositoryPort } from "../../ports/invoice-read-repository.port.js";
import type { InvoiceDetailsReadModel } from "../../read-models/invoice.read-model.js";

export class GetInvoiceUseCase {
  constructor(private readonly readRepository: InvoiceReadRepositoryPort) {}

  async execute(id: string): Promise<InvoiceDetailsReadModel> {
    const invoice = await this.readRepository.findDetailsById(id);
    if (!invoice) throw new NotFoundError("Invoice", id);
    return invoice;
  }
}
