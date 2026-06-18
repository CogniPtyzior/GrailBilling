/**
 * Finalizes an invoice by creating snapshots and assigning a unique reference.
 */
import { NotFoundError } from "../../../../../shared/application/errors/not-found.error.js";
import type { ClockPort } from "../../../../../shared/application/ports/clock.port.js";
import type { InvoiceRepositoryPort } from "../../../domain/repositories/invoice.repository.port.js";
import { InvoiceId } from "../../../domain/value-objects/ids.js";
import type { FinalizeInvoiceCommand } from "../../commands/finalize-invoice.command.js";
import type { CustomerSnapshotProviderPort, CompanySnapshotProviderPort, LegalSnapshotProviderPort } from "../../ports/providers.js";
import type { InvoiceReferenceGeneratorPort } from "../../ports/reference-generators.js";

export class FinalizeInvoiceUseCase {
  constructor(
    private readonly invoiceRepository: InvoiceRepositoryPort,
    private readonly customerProvider: CustomerSnapshotProviderPort,
    private readonly companyProvider: CompanySnapshotProviderPort,
    private readonly legalProvider: LegalSnapshotProviderPort,
    private readonly referenceGenerator: InvoiceReferenceGeneratorPort,
    private readonly clock: ClockPort
  ) {}

  async execute(command: FinalizeInvoiceCommand): Promise<void> {
    const invoice = await this.invoiceRepository.findById(InvoiceId.create(command.invoiceId));
    if (!invoice) throw new NotFoundError("Invoice", command.invoiceId);
    if (invoice.isIssued()) return;
    const issuedAt = this.clock.now();
    const [customerSnapshot, companySnapshot, legalSnapshot] = await Promise.all([
      this.customerProvider.getSnapshot(invoice.customerId),
      this.companyProvider.getSnapshot(invoice.companyId),
      this.legalProvider.getSnapshot(invoice.companyId)
    ]);
    const reference = await this.referenceGenerator.generateNext({ companyId: invoice.companyId, issuedAt });
    invoice.finalize({ reference, issuedAt, customerSnapshot, companySnapshot, legalSnapshot });
    const saved = await this.invoiceRepository.saveIssuedIfDraft(invoice);
    if (saved) return;

    const current = await this.invoiceRepository.findById(InvoiceId.create(command.invoiceId));
    if (current?.isIssued()) return;
    if (!current) throw new NotFoundError("Invoice", command.invoiceId);
    current.finalize({ reference, issuedAt, customerSnapshot, companySnapshot, legalSnapshot });
    await this.invoiceRepository.saveIssuedIfDraft(current);
  }
}
