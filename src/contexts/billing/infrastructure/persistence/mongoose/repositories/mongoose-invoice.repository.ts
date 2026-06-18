/**
 * Mongoose command-side repository for Invoice aggregate persistence.
 */
import type { ClientSession } from "mongoose";
import type { TransactionContext } from "../../../../../../shared/application/ports/transaction-manager.port.js";
import type { Invoice } from "../../../../domain/entities/invoice.entity.js";
import type { InvoiceFilter, InvoiceRepositoryPort } from "../../../../domain/repositories/invoice.repository.port.js";
import type { InvoiceId } from "../../../../domain/value-objects/ids.js";
import type { InvoiceReference } from "../../../../domain/value-objects/invoice-reference.vo.js";
import { InvoiceStatus } from "../../../../domain/value-objects/status.js";
import { InvoiceMapper } from "../mappers/invoice.mapper.js";
import { InvoiceModel } from "../schemas/invoice.schema.js";

export class MongooseInvoiceRepository implements InvoiceRepositoryPort {
  async save(invoice: Invoice, context?: TransactionContext): Promise<void> {
    const data = InvoiceMapper.toPersistence(invoice);
    await InvoiceModel.updateOne({ _id: invoice.id.value }, data, {
      upsert: true,
      session: context?.native as ClientSession | undefined
    });
  }

  async saveIssuedIfDraft(invoice: Invoice, context?: TransactionContext): Promise<boolean> {
    const data = InvoiceMapper.toPersistence(invoice);
    const result = await InvoiceModel.updateOne(
      { _id: invoice.id.value, status: InvoiceStatus.Draft },
      data,
      { session: context?.native as ClientSession | undefined }
    );
    return result.matchedCount === 1;
  }

  async findById(id: InvoiceId, context?: TransactionContext): Promise<Invoice | null> {
    const doc = await InvoiceModel.findById(id.value)
      .session((context?.native as ClientSession | undefined) ?? null)
      .lean();
    return doc ? InvoiceMapper.toDomain(doc) : null;
  }

  async findByReference(reference: InvoiceReference): Promise<Invoice | null> {
    const doc = await InvoiceModel.findOne({ reference: reference.value }).lean();
    return doc ? InvoiceMapper.toDomain(doc) : null;
  }

  async findMany(filter: InvoiceFilter): Promise<Invoice[]> {
    const query: Record<string, unknown> = {};
    if (filter.companyId) query.companyId = filter.companyId.value;
    if (filter.customerId) query.customerId = filter.customerId.value;
    if (filter.status) query.status = filter.status;
    if (filter.paymentStatus) query.paymentStatus = filter.paymentStatus;
    if (!filter.includeDeleted) query.deletedAt = null;
    const docs = await InvoiceModel.find(query).skip(filter.offset ?? 0).limit(filter.limit ?? 50).lean();
    return docs.map((doc) => InvoiceMapper.toDomain(doc));
  }

  async existsByReference(reference: InvoiceReference): Promise<boolean> {
    return Boolean(await InvoiceModel.exists({ reference: reference.value }));
  }
}
