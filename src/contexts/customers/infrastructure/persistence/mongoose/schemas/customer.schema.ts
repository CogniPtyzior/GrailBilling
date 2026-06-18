/**
 * Mongoose schema for customer billing profiles.
 *
 * Billing never persists this document shape inside invoices; it snapshots only
 * the fields needed for issued invoices.
 */
import { Schema, model } from "mongoose";

const addressSchema = new Schema({
  line1: { type: String, required: true },
  postalCode: { type: String, required: true },
  city: { type: String, required: true },
  country: { type: String, required: true }
}, { _id: false });

const customerSchema = new Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String },
  billingAddress: { type: addressSchema, required: true }
}, { timestamps: true, collection: "customers" });

customerSchema.index({ name: 1 });
// Email is unique only when provided, keeping demo data flexible.
customerSchema.index({ email: 1 }, {
  unique: true,
  sparse: true
});

export const CustomerModel = model("Customer", customerSchema);
