/**
 * Mongoose command-side repository for Payment persistence.
 */
import type { ClientSession } from "mongoose";
import { ConflictError } from "../../../../../../shared/application/errors/conflict.error.js";
import type { TransactionContext } from "../../../../../../shared/application/ports/transaction-manager.port.js";
import type { Payment } from "../../../../domain/entities/payment.entity.js";
import type { PaymentRepositoryPort } from "../../../../domain/repositories/payment.repository.port.js";
import type { InvoiceId, PaymentId } from "../../../../domain/value-objects/ids.js";
import { PaymentMapper } from "../mappers/payment.mapper.js";
import { PaymentModel } from "../schemas/payment.schema.js";

export class MongoosePaymentRepository implements PaymentRepositoryPort {
  async save(payment: Payment, context?: TransactionContext): Promise<void> {
    try {
      await PaymentModel.updateOne(
        { _id: payment.id.value },
        PaymentMapper.toPersistence(payment),
        { upsert: true, session: context?.native as ClientSession | undefined }
      );
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError(
          "PAYMENT_EXTERNAL_REFERENCE_ALREADY_EXISTS",
          "A payment with this external reference already exists for this company."
        );
      }
      throw error;
    }
  }

  async findById(id: PaymentId): Promise<Payment | null> {
    const doc = await PaymentModel.findById(id.value).lean();
    return doc ? PaymentMapper.toDomain(doc) : null;
  }

  async findManyByInvoiceId(invoiceId: InvoiceId, context?: TransactionContext): Promise<Payment[]> {
    const docs = await PaymentModel.find({ invoiceId: invoiceId.value })
      .session((context?.native as ClientSession | undefined) ?? null)
      .lean();
    return docs.map((doc) => PaymentMapper.toDomain(doc));
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
