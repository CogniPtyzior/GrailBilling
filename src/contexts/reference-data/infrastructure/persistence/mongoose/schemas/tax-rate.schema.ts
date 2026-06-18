/**
 * Mongoose schema for tax rate reference data.
 */
import { Schema, model } from "mongoose";

const taxRateSchema = new Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  rate: { type: Number, required: true },
  country: { type: String, required: true },
  active: { type: Boolean, required: true, default: true }
}, { timestamps: true, collection: "taxRates" });

// A country/rate/active tuple is enough uniqueness for the demo dataset.
taxRateSchema.index({ country: 1, rate: 1, active: 1 }, { unique: true });
// API lists commonly filter by country and active, then sort by rate.
taxRateSchema.index({ country: 1, active: 1, rate: 1 });

export const TaxRateModel = model("TaxRate", taxRateSchema);
