/**
 * Query-side repository returning API-ready invoice read models.
 */
import type {
  InvoiceReadRepositoryPort,
  InvoiceListFilter
} from "../../../../application/ports/invoice-read-repository.port.js";
import type { InvoiceDetailsReadModel } from "../../../../application/read-models/invoice.read-model.js";
import { InvoiceModel } from "../schemas/invoice.schema.js";

function toReadModel(doc: any): InvoiceDetailsReadModel {
  return {
    id: doc._id,
    reference: doc.reference ?? undefined,
    status: doc.status,
    paymentStatus: doc.paymentStatus,
    creditStatus: doc.creditStatus,
    customerId: doc.customerId,
    companyId: doc.companyId,
    customerSnapshot: doc.customerSnapshot,
    companySnapshot: doc.companySnapshot,
    legalSnapshot: doc.legalSnapshot,
    description: doc.description,
    lines: doc.lines.map((line: any) => {
      const excluding = Math.round(line.quantity * line.unitPrice * 100) / 100;
      const tax = Math.round(excluding * line.taxRate) / 100;
      return {
        id: line._id,
        label: line.label,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        taxRate: line.taxRate,
        totalExcludingTax: excluding,
        totalTax: tax,
        totalIncludingTax: Math.round((excluding + tax) * 100) / 100
      };
    }),
    totals: {
      excludingTax: doc.totals.excludingTax,
      tax: doc.totals.tax,
      includingTax: doc.totals.includingTax
    },
    issuedAt: doc.issuedAt?.toISOString(),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString()
  };
}

export class MongooseInvoiceReadRepository implements InvoiceReadRepositoryPort {
  async findDetailsById(id: string): Promise<InvoiceDetailsReadModel | null> {
    const doc = await InvoiceModel.findOne({ _id: id, deletedAt: null }).lean();
    return doc ? toReadModel(doc) : null;
  }

  async findMany(filter: InvoiceListFilter): Promise<InvoiceDetailsReadModel[]> {
    const query: Record<string, unknown> = { deletedAt: null };
    if (filter.companyId) query.companyId = filter.companyId;
    if (filter.customerId) query.customerId = filter.customerId;
    if (filter.status) query.status = filter.status;
    if (filter.paymentStatus) query.paymentStatus = filter.paymentStatus;
    const docs = await InvoiceModel.find(query)
      .sort({ createdAt: -1 })
      .skip(filter.offset ?? 0)
      .limit(filter.limit ?? 50)
      .lean();
    return docs.map(toReadModel);
  }
}
