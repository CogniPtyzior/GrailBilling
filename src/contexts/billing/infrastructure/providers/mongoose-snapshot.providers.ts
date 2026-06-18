/**
 * Snapshot providers read external context persistence and freeze data for Billing.
 */
import { NotFoundError } from "../../../../shared/application/errors/not-found.error.js";
import { CompanyModel } from "../../../companies/infrastructure/persistence/mongoose/schemas/company.schema.js";
import { CustomerModel } from "../../../customers/infrastructure/persistence/mongoose/schemas/customer.schema.js";
import type { CompanyId, CustomerId } from "../../domain/value-objects/ids.js";
import type { CompanySnapshot, CustomerSnapshot, LegalSnapshot } from "../../domain/value-objects/snapshots.js";
import type { CompanySnapshotProviderPort, CustomerSnapshotProviderPort, LegalSnapshotProviderPort } from "../../application/ports/providers.js";

export class MongooseCustomerSnapshotProvider implements CustomerSnapshotProviderPort {
  async getSnapshot(customerId: CustomerId): Promise<CustomerSnapshot> {
    const customer = await CustomerModel.findById(customerId.value).lean();
    if (!customer) throw new NotFoundError("Customer", customerId.value);
    return {
      customerId: customerId.value,
      name: customer.name,
      email: customer.email ?? undefined,
      billingAddress: customer.billingAddress
    };
  }
}

export class MongooseCompanySnapshotProvider implements CompanySnapshotProviderPort {
  async getSnapshot(companyId: CompanyId): Promise<CompanySnapshot> {
    const company = await CompanyModel.findById(companyId.value).lean();
    if (!company) throw new NotFoundError("Company", companyId.value);
    return {
      companyId: companyId.value,
      name: company.name,
      legalName: company.legalName,
      vatNumber: company.vatNumber ?? undefined,
      address: company.address
    };
  }
}

export class MongooseLegalSnapshotProvider implements LegalSnapshotProviderPort {
  async getSnapshot(companyId: CompanyId): Promise<LegalSnapshot> {
    const company = await CompanyModel.findById(companyId.value).lean();
    if (!company) throw new NotFoundError("Company", companyId.value);
    return { mentions: company.legalMentions ?? [] };
  }
}
