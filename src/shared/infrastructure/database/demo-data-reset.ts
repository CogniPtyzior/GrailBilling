/**
 * Resets the demo database to a deterministic state for local/API demos.
 */
import { User } from "../../../contexts/auth/domain/entities/user.entity.js";
import type { UserRole } from "../../../contexts/auth/domain/entities/user.entity.js";
import { MongooseTokenEpochStore } from "../../../contexts/auth/infrastructure/persistence/mongoose/repositories/mongoose-token-epoch-store.js";
import { MongooseUserRepository } from "../../../contexts/auth/infrastructure/persistence/mongoose/repositories/mongoose-user.repository.js";
import { UserModel } from "../../../contexts/auth/infrastructure/persistence/mongoose/schemas/user.schema.js";
import { BcryptPasswordHasher } from "../../../contexts/auth/infrastructure/security/bcrypt-password-hasher.js";
import { InvoiceLine } from "../../../contexts/billing/domain/entities/invoice-line.entity.js";
import { Invoice } from "../../../contexts/billing/domain/entities/invoice.entity.js";
import {
  CompanyId,
  CustomerId,
  InvoiceId,
  InvoiceLineId,
  ProductId
} from "../../../contexts/billing/domain/value-objects/ids.js";
import { Quantity } from "../../../contexts/billing/domain/value-objects/quantity.vo.js";
import { TaxRate } from "../../../contexts/billing/domain/value-objects/tax-rate.vo.js";
import {
  InvoiceCreditStatus,
  InvoicePaymentStatus,
  InvoiceStatus
} from "../../../contexts/billing/domain/value-objects/status.js";
import {
  MongooseCompanySnapshotProvider,
  MongooseCustomerSnapshotProvider,
  MongooseLegalSnapshotProvider
} from "../../../contexts/billing/infrastructure/providers/mongoose-snapshot.providers.js";
import { MongooseInvoiceRepository } from "../../../contexts/billing/infrastructure/persistence/mongoose/repositories/mongoose-invoice.repository.js";
import { CounterModel } from "../../../contexts/billing/infrastructure/persistence/mongoose/schemas/counter.schema.js";
import { InvoiceModel } from "../../../contexts/billing/infrastructure/persistence/mongoose/schemas/invoice.schema.js";
import { PaymentModel } from "../../../contexts/billing/infrastructure/persistence/mongoose/schemas/payment.schema.js";
import { MongoInvoiceReferenceGenerator } from "../../../contexts/billing/infrastructure/services/mongo-invoice-reference-generator.js";
import { Product } from "../../../contexts/catalog/domain/entities/product.entity.js";
import { MongooseProductRepository } from "../../../contexts/catalog/infrastructure/persistence/mongoose/repositories/mongoose-product.repository.js";
import { ProductModel } from "../../../contexts/catalog/infrastructure/persistence/mongoose/schemas/product.schema.js";
import { Company } from "../../../contexts/companies/domain/entities/company.entity.js";
import { MongooseCompanyRepository } from "../../../contexts/companies/infrastructure/persistence/mongoose/repositories/mongoose-company.repository.js";
import { CompanyModel } from "../../../contexts/companies/infrastructure/persistence/mongoose/schemas/company.schema.js";
import { Customer } from "../../../contexts/customers/domain/entities/customer.entity.js";
import { MongooseCustomerRepository } from "../../../contexts/customers/infrastructure/persistence/mongoose/repositories/mongoose-customer.repository.js";
import { CustomerModel } from "../../../contexts/customers/infrastructure/persistence/mongoose/schemas/customer.schema.js";
import { TaxRate as ReferenceTaxRate } from "../../../contexts/reference-data/domain/entities/tax-rate.entity.js";
import { MongooseTaxRateRepository } from "../../../contexts/reference-data/infrastructure/persistence/mongoose/repositories/mongoose-tax-rate.repository.js";
import { TaxRateModel } from "../../../contexts/reference-data/infrastructure/persistence/mongoose/schemas/tax-rate.schema.js";
import { Money } from "../../domain/value-objects/money.vo.js";
import { config } from "../config/env.js";
import { metricsRegistry } from "../observability/metrics-registry.js";

export async function resetDemoData(): Promise<void> {
  try {
    const tokenEpochs = new MongooseTokenEpochStore();
    await tokenEpochs.rotateEpoch();
    await clearDemoCollections();

    const companies = new MongooseCompanyRepository();
    const customers = new MongooseCustomerRepository();
    const products = new MongooseProductRepository();
    const taxRates = new MongooseTaxRateRepository();
    const invoices = new MongooseInvoiceRepository();

    await seedAuthUsers();
    await taxRates.save(
      ReferenceTaxRate.create({
        id: "tax-fr-standard-20",
        name: "French standard VAT",
        rate: 20,
        country: "FR",
        active: true
      })
    );
    await companies.save(
      Company.create({
        id: "company-grail",
        name: "Grail Billing",
        legalName: "Grail Billing SAS",
        vatNumber: "FR12345678901",
        address: {
          line1: "1 avenue de l'Architecture",
          postalCode: "75002",
          city: "Paris",
          country: "FR"
        },
        legalMentions: ["Payment due within 30 days.", "Late payment penalties may apply."]
      })
    );
    await customers.save(
      Customer.create({
        id: "customer-acme",
        name: "ACME Corporation",
        email: "billing@acme.test",
        billingAddress: {
          line1: "10 rue Victor Hugo",
          postalCode: "75001",
          city: "Paris",
          country: "FR"
        }
      })
    );
    await products.save(
      Product.create({
        id: "product-architecture-workshop",
        name: "Architecture workshop",
        description: "DDD and hexagonal architecture workshop",
        unitPrice: 750,
        currency: "EUR",
        defaultTaxRateId: "tax-fr-standard-20",
        active: true
      })
    );

    const draftInvoice = createDeterministicDraft({
      id: "invoice-seed-draft",
      description: "Seed draft invoice",
      lineId: "invoice-line-seed-draft-1"
    });
    await invoices.save(draftInvoice);

    const issuedInvoice = createDeterministicDraft({
      id: "invoice-seed-issued",
      description: "Seed issued invoice",
      lineId: "invoice-line-seed-issued-1"
    });
    const issuedAt = new Date("2026-06-15T10:00:00.000Z");
    const [customerSnapshot, companySnapshot, legalSnapshot] = await Promise.all([
      new MongooseCustomerSnapshotProvider().getSnapshot(issuedInvoice.customerId),
      new MongooseCompanySnapshotProvider().getSnapshot(issuedInvoice.companyId),
      new MongooseLegalSnapshotProvider().getSnapshot(issuedInvoice.companyId)
    ]);
    const reference = await new MongoInvoiceReferenceGenerator().generateNext({
      companyId: issuedInvoice.companyId,
      issuedAt
    });

    issuedInvoice.finalize({
      reference,
      issuedAt,
      customerSnapshot,
      companySnapshot,
      legalSnapshot
    });
    await invoices.save(issuedInvoice);
    await tokenEpochs.rotateEpoch();
    if (config.observability.metricsEnabled) metricsRegistry.recordDemoReset("success");
  } catch (error) {
    if (config.observability.metricsEnabled) metricsRegistry.recordDemoReset("failure");
    throw error;
  }
}

async function clearDemoCollections(): Promise<void> {
  await Promise.all([
    UserModel.deleteMany({}),
    CounterModel.deleteMany({}),
    InvoiceModel.deleteMany({}),
    PaymentModel.deleteMany({}),
    ProductModel.deleteMany({}),
    CompanyModel.deleteMany({}),
    CustomerModel.deleteMany({}),
    TaxRateModel.deleteMany({})
  ]);
}

async function seedAuthUsers(): Promise<void> {
  await Promise.all([
    seedUser({
      id: "user-admin",
      username: config.auth.seededUsers.admin.username,
      password: config.auth.seededUsers.admin.password,
      role: "admin"
    }),
    seedUser({
      id: "user-demo",
      username: config.auth.seededUsers.demo.username,
      password: config.auth.seededUsers.demo.password,
      role: "demo"
    })
  ]);
}

async function seedUser(input: {
  id: string;
  username: string;
  password: string;
  role: UserRole;
}): Promise<void> {
  const users = new MongooseUserRepository();
  const passwords = new BcryptPasswordHasher();
  await users.save(
    new User({
      id: input.id,
      username: input.username,
      passwordHash: await passwords.hash(input.password),
      role: input.role,
      active: true
    })
  );
}

function createWorkshopLine(id: string) {
  return InvoiceLine.create({
    id: InvoiceLineId.create(id),
    productId: ProductId.create("product-architecture-workshop"),
    label: "Architecture workshop",
    quantity: Quantity.create(2),
    unitPrice: Money.create(750),
    taxRate: TaxRate.create(20)
  });
}

function createDeterministicDraft(input: { id: string; description: string; lineId: string }) {
  const now = new Date();
  const lines = [createWorkshopLine(input.lineId)];
  const totalExcludingTax = Money.sum(lines.map((line) => line.totalExcludingTax()));
  const totalTax = Money.sum(lines.map((line) => line.totalTax()));

  return Invoice.restore({
    id: InvoiceId.create(input.id),
    status: InvoiceStatus.Draft,
    paymentStatus: InvoicePaymentStatus.Unpaid,
    creditStatus: InvoiceCreditStatus.None,
    customerId: CustomerId.create("customer-acme"),
    companyId: CompanyId.create("company-grail"),
    lines,
    totalExcludingTax,
    totalTax,
    totalIncludingTax: totalExcludingTax.add(totalTax),
    description: input.description,
    createdAt: now,
    updatedAt: now
  });
}
