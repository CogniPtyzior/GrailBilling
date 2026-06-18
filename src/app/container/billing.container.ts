/**
 * Composition root for the Billing bounded context.
 */
import { SystemClock } from "../../shared/application/ports/clock.port.js";
import { MongooseTransactionManager } from "../../shared/infrastructure/database/mongoose-transaction-manager.js";
import { InvoicePaymentStatusCalculator } from "../../contexts/billing/domain/services/invoice-payment-status-calculator.service.js";
import { PaymentPolicy } from "../../contexts/billing/domain/services/payment-policy.service.js";
import { MongooseInvoiceReadRepository } from "../../contexts/billing/infrastructure/persistence/mongoose/repositories/mongoose-invoice-read.repository.js";
import { MongooseInvoiceRepository } from "../../contexts/billing/infrastructure/persistence/mongoose/repositories/mongoose-invoice.repository.js";
import { MongoosePaymentRepository } from "../../contexts/billing/infrastructure/persistence/mongoose/repositories/mongoose-payment.repository.js";
import {
  MongooseCompanySnapshotProvider,
  MongooseCustomerSnapshotProvider,
  MongooseLegalSnapshotProvider
} from "../../contexts/billing/infrastructure/providers/mongoose-snapshot.providers.js";
import { MongoInvoiceReferenceGenerator } from "../../contexts/billing/infrastructure/services/mongo-invoice-reference-generator.js";
import { InvoiceController } from "../../contexts/billing/presentation/http/controllers/invoice.controller.js";
import { CreateInvoiceDraftUseCase } from "../../contexts/billing/application/use-cases/commands/create-invoice-draft.use-case.js";
import { FinalizeInvoiceUseCase } from "../../contexts/billing/application/use-cases/commands/finalize-invoice.use-case.js";
import { RegisterPaymentUseCase } from "../../contexts/billing/application/use-cases/commands/register-payment.use-case.js";
import { ListInvoicesUseCase } from "../../contexts/billing/application/use-cases/queries/list-invoices.use-case.js";
import { GetInvoiceUseCase } from "../../contexts/billing/application/use-cases/queries/get-invoice.use-case.js";

export function createBillingContainer() {
  const invoiceRepository = new MongooseInvoiceRepository();
  const paymentRepository = new MongoosePaymentRepository();
  const readRepository = new MongooseInvoiceReadRepository();
  const getInvoice = new GetInvoiceUseCase(readRepository);
  const listInvoices = new ListInvoicesUseCase(readRepository);
  const createInvoice = new CreateInvoiceDraftUseCase(invoiceRepository);
  const finalizeInvoice = new FinalizeInvoiceUseCase(
    invoiceRepository,
    new MongooseCustomerSnapshotProvider(),
    new MongooseCompanySnapshotProvider(),
    new MongooseLegalSnapshotProvider(),
    new MongoInvoiceReferenceGenerator(),
    new SystemClock()
  );
  const registerPayment = new RegisterPaymentUseCase(
    invoiceRepository,
    paymentRepository,
    new MongooseTransactionManager(),
    new PaymentPolicy(),
    new InvoicePaymentStatusCalculator()
  );
  return {
    invoiceController: new InvoiceController(
      createInvoice,
      getInvoice,
      listInvoices,
      finalizeInvoice,
      registerPayment
    )
  };
}
