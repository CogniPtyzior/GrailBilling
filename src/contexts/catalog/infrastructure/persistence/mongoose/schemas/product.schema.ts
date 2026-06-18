/**
 * Mongoose schema for catalog products.
 *
 * Products are reference data for invoice line creation; invoice line amounts
 * are copied so historical invoices do not depend on this collection.
 */
import { Schema, model } from "mongoose";

const productSchema = new Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
  unitPrice: { type: Number, required: true },
  currency: { type: String, required: true, default: "EUR" },
  defaultTaxRateId: { type: String },
  active: { type: Boolean, required: true, default: true }
}, { timestamps: true, collection: "products" });

productSchema.index({ active: 1, name: 1 });
productSchema.index({ name: 1 });
// Allows quick lookup of products linked to a reference-data tax rate.
productSchema.index({ defaultTaxRateId: 1 });

export const ProductModel = model("Product", productSchema);
