/**
 * Mongoose schema for issuing companies.
 *
 * The collection stores mutable legal identity data. Billing copies this data
 * into invoice snapshots during finalization.
 */
import { Schema, model } from "mongoose";

const addressSchema = new Schema({
  line1: { type: String, required: true },
  postalCode: { type: String, required: true },
  city: { type: String, required: true },
  country: { type: String, required: true }
}, { _id: false });

const companySchema = new Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  legalName: { type: String, required: true },
  vatNumber: { type: String },
  address: { type: addressSchema, required: true },
  legalMentions: { type: [String], required: true, default: [] }
}, { timestamps: true, collection: "companies" });

companySchema.index({ name: 1 });
// vatNumber is unique when present, but small demo companies may omit it.
companySchema.index({ vatNumber: 1 }, {
  unique: true,
  sparse: true
});

export const CompanyModel = model("Company", companySchema);
