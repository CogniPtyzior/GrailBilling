/**
 * Query-side repository returns read models optimized for API responses.
 */
import type { InvoiceDetailsReadModel } from "../read-models/invoice.read-model.js";

export type InvoiceListFilter = {
  companyId?: string;
  customerId?: string;
  status?: string;
  paymentStatus?: string;
  limit?: number;
  offset?: number;
};

export interface InvoiceReadRepositoryPort {
  findDetailsById(id: string): Promise<InvoiceDetailsReadModel | null>;
  findMany(filter: InvoiceListFilter): Promise<InvoiceDetailsReadModel[]>;
}
