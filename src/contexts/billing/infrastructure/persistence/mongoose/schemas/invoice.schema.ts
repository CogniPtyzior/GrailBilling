/**
 * Mongoose schema for invoice persistence documents and indexes.
 */
import { Schema, model } from "mongoose";

const invoiceLineSchema = new Schema({
  _id: { type: String, required: true },
  productId: { type: String },
  label: { type: String, required: true },
  description: { type: String },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  currency: { type: String, required: true, default: "EUR" },
  taxRate: { type: Number, required: true }
}, { _id: false });

const invoiceSchema = new Schema({
  _id: { type: String, required: true },
  reference: { type: String, default: null },
  status: { type: String, required: true },
  paymentStatus: { type: String, required: true },
  creditStatus: { type: String, required: true },
  customerId: { type: String, required: true },
  companyId: { type: String, required: true },
  customerSnapshot: { type: Schema.Types.Mixed },
  companySnapshot: { type: Schema.Types.Mixed },
  legalSnapshot: { type: Schema.Types.Mixed },
  lines: { type: [invoiceLineSchema], required: true },
  totals: {
    excludingTax: { type: Number, required: true },
    tax: { type: Number, required: true },
    includingTax: { type: Number, required: true },
    currency: { type: String, required: true, default: "EUR" }
  },
  description: { type: String },
  issuedAt: { type: Date },
  deletedAt: { type: Date, default: null }
}, { timestamps: true, collection: "invoices" });

invoiceSchema.index({ companyId: 1, reference: 1 }, {
  unique: true,
  partialFilterExpression: { reference: { $type: "string" } }
});
// List endpoints always exclude deleted invoices and sort by newest first.
invoiceSchema.index({ deletedAt: 1, createdAt: -1 });
invoiceSchema.index({ companyId: 1, deletedAt: 1, createdAt: -1 });
invoiceSchema.index({ companyId: 1, status: 1, deletedAt: 1, createdAt: -1 });
invoiceSchema.index({ companyId: 1, paymentStatus: 1, deletedAt: 1, createdAt: -1 });
invoiceSchema.index({ companyId: 1, creditStatus: 1, deletedAt: 1, createdAt: -1 });
invoiceSchema.index({ companyId: 1, customerId: 1, deletedAt: 1, createdAt: -1 });

export const InvoiceModel = model("Invoice", invoiceSchema);
export type InvoiceDocument = ReturnType<typeof InvoiceModel.hydrate>;
