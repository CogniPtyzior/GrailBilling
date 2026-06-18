/**
 * Synchronizes MongoDB indexes for every Mongoose model used by the API.
 */
import { AuthTokenEpochModel } from "../../../contexts/auth/infrastructure/persistence/mongoose/schemas/auth-token-epoch.schema.js";
import { UserModel } from "../../../contexts/auth/infrastructure/persistence/mongoose/schemas/user.schema.js";
import { InvoiceModel } from "../../../contexts/billing/infrastructure/persistence/mongoose/schemas/invoice.schema.js";
import { PaymentModel } from "../../../contexts/billing/infrastructure/persistence/mongoose/schemas/payment.schema.js";
import { CounterModel } from "../../../contexts/billing/infrastructure/persistence/mongoose/schemas/counter.schema.js";
import { ProductModel } from "../../../contexts/catalog/infrastructure/persistence/mongoose/schemas/product.schema.js";
import { CompanyModel } from "../../../contexts/companies/infrastructure/persistence/mongoose/schemas/company.schema.js";
import { CustomerModel } from "../../../contexts/customers/infrastructure/persistence/mongoose/schemas/customer.schema.js";
import { TaxRateModel } from "../../../contexts/reference-data/infrastructure/persistence/mongoose/schemas/tax-rate.schema.js";

export async function syncMongoIndexes(): Promise<void> {
  await Promise.all([
    AuthTokenEpochModel.syncIndexes(),
    UserModel.syncIndexes(),
    InvoiceModel.syncIndexes(),
    PaymentModel.syncIndexes(),
    CounterModel.syncIndexes(),
    ProductModel.syncIndexes(),
    CompanyModel.syncIndexes(),
    CustomerModel.syncIndexes(),
    TaxRateModel.syncIndexes()
  ]);
}
