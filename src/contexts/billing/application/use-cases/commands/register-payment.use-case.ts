/**
 * Registers a payment atomically with the invoice payment status update.
 */
import { NotFoundError } from "../../../../../shared/application/errors/not-found.error.js";
import type { TransactionManagerPort } from "../../../../../shared/application/ports/transaction-manager.port.js";
import { Money } from "../../../../../shared/domain/value-objects/money.vo.js";
import { Payment } from "../../../domain/entities/payment.entity.js";
import type { InvoiceRepositoryPort } from "../../../domain/repositories/invoice.repository.port.js";
import type { PaymentRepositoryPort } from "../../../domain/repositories/payment.repository.port.js";
import { InvoicePaymentStatusCalculator } from "../../../domain/services/invoice-payment-status-calculator.service.js";
import { PaymentPolicy } from "../../../domain/services/payment-policy.service.js";
import { InvoiceId } from "../../../domain/value-objects/ids.js";
import { PaymentMethod } from "../../../domain/value-objects/status.js";
import type { RegisterPaymentCommand } from "../../commands/register-payment.command.js";

export class RegisterPaymentUseCase {
  constructor(
    private readonly invoices: InvoiceRepositoryPort,
    private readonly payments: PaymentRepositoryPort,
    private readonly transactions: TransactionManagerPort,
    private readonly policy: PaymentPolicy,
    private readonly calculator: InvoicePaymentStatusCalculator
  ) {}

  async execute(command: RegisterPaymentCommand): Promise<void> {
    await this.transactions.runInTransaction(async (context) => {
      const invoice = await this.invoices.findById(InvoiceId.create(command.invoiceId), context);
      if (!invoice) throw new NotFoundError("Invoice", command.invoiceId);
      const existing = await this.payments.findManyByInvoiceId(invoice.id, context);
      const payment = Payment.createSucceeded({
        invoiceId: invoice.id,
        companyId: invoice.companyId,
        amount: Money.create(command.amount, command.currency ?? "EUR"),
        method: command.method as PaymentMethod,
        paidAt: command.paidAt ?? new Date(),
        externalReference: command.externalReference
      });
      this.policy.ensureCanRegisterPayment(invoice, existing, payment);
      await this.payments.save(payment, context);
      invoice.updatePaymentStatus(this.calculator.calculate(invoice, [...existing, payment]));
      await this.invoices.save(invoice, context);
    });
  }
}
