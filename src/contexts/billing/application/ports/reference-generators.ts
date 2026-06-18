/**
 * Reference generators hide atomic counter details behind application ports.
 */
import type { CompanyId } from "../../domain/value-objects/ids.js";
import type { CreditNoteReference, InvoiceReference } from "../../domain/value-objects/invoice-reference.vo.js";

export type GenerateReferenceInput = {
  companyId: CompanyId;
  issuedAt: Date;
};

export interface InvoiceReferenceGeneratorPort {
  generateNext(input: GenerateReferenceInput): Promise<InvoiceReference>;
}

export interface CreditNoteReferenceGeneratorPort {
  generateNext(input: GenerateReferenceInput): Promise<CreditNoteReference>;
}
