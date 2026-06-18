/**
 * Atomic MongoDB reference generator for invoice and credit note documents.
 */
import type { CreditNoteReference, InvoiceReference } from "../../domain/value-objects/invoice-reference.vo.js";
import { CreditNoteReference as CNRef, InvoiceReference as InvRef } from "../../domain/value-objects/invoice-reference.vo.js";
import type { GenerateReferenceInput, InvoiceReferenceGeneratorPort, CreditNoteReferenceGeneratorPort } from "../../application/ports/reference-generators.js";
import { CounterModel } from "../persistence/mongoose/schemas/counter.schema.js";

async function nextSequence(input: GenerateReferenceInput, type: "invoice" | "credit_note"): Promise<number> {
  const year = input.issuedAt.getFullYear();
  const id = `${type}:${input.companyId.value}:${year}`;
  const counter = await CounterModel.findOneAndUpdate(
    { _id: id },
    { $inc: { sequence: 1 }, $setOnInsert: { companyId: input.companyId.value, year, type } },
    { new: true, upsert: true }
  ).lean();
  return counter.sequence;
}

export class MongoInvoiceReferenceGenerator implements InvoiceReferenceGeneratorPort {
  async generateNext(input: GenerateReferenceInput): Promise<InvoiceReference> {
    const seq = await nextSequence(input, "invoice");
    return InvRef.create(`INV-${input.issuedAt.getFullYear()}-${String(seq).padStart(4, "0")}`);
  }
}

export class MongoCreditNoteReferenceGenerator implements CreditNoteReferenceGeneratorPort {
  async generateNext(input: GenerateReferenceInput): Promise<CreditNoteReference> {
    const seq = await nextSequence(input, "credit_note");
    return CNRef.create(`CN-${input.issuedAt.getFullYear()}-${String(seq).padStart(4, "0")}`);
  }
}
