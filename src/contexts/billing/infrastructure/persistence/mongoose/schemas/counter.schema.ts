/**
 * Counter schema used to generate atomic document references.
 */
import { Schema, model } from "mongoose";

const counterSchema = new Schema({
  _id: { type: String, required: true },
  companyId: { type: String, required: true },
  year: { type: Number, required: true },
  type: { type: String, required: true },
  sequence: { type: Number, required: true, default: 0 }
}, { collection: "document_counters" });

counterSchema.index({ companyId: 1, year: 1, type: 1 }, { unique: true });

export const CounterModel = model("DocumentCounter", counterSchema);
