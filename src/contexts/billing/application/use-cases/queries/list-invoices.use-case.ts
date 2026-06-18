/**
 * Lists invoices through the query side.
 *
 * This use case returns read models instead of domain entities because listing
 * invoices is a read concern.
 */
import type {
  InvoiceListFilter,
  InvoiceReadRepositoryPort
} from "../../ports/invoice-read-repository.port.js";
import type { InvoiceDetailsReadModel } from "../../read-models/invoice.read-model.js";

/**
 * Query object used to filter invoice lists.
 */
export type ListInvoicesQuery = InvoiceListFilter;

/**
 * Query use case for listing invoices.
 */
export class ListInvoicesUseCase {
  constructor(private readonly invoiceReadRepository: InvoiceReadRepositoryPort) {}

  /**
   * Returns invoice read models matching the provided filters.
   */
  async execute(query: ListInvoicesQuery): Promise<InvoiceDetailsReadModel[]> {
    return this.invoiceReadRepository.findMany(query);
  }
}
