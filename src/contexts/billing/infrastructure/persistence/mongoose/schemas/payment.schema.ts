/**
 * Mongoose schema for payment persistence documents and indexes.
 */
import { Schema, model } from "mongoose";

const paymentSchema = new Schema({
  _id: { type: String, required: true },
  invoiceId: { type: String, required: true },
  companyId: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, required: true, default: "EUR" },
  method: { type: String, required: true },
  status: { type: String, required: true },
  paidAt: { type: Date },
  externalReference: { type: String }
}, { timestamps: true, collection: "payments" });

paymentSchema.index({ invoiceId: 1, status: 1 });
paymentSchema.index({ companyId: 1, createdAt: -1 });
// External references are idempotency keys scoped to the issuing company.
paymentSchema.index({ companyId: 1, externalReference: 1 }, {
  unique: true,
  partialFilterExpression: { externalReference: { $type: "string" } }
});

export const PaymentModel = model("Payment", paymentSchema);
export type PaymentDocument = ReturnType<typeof PaymentModel.hydrate>;
