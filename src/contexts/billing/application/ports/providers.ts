/**
 * Provider ports let Billing request external snapshots without coupling contexts.
 */
import type { CompanyId, CustomerId } from "../../domain/value-objects/ids.js";
import type { CompanySnapshot, CustomerSnapshot, LegalSnapshot } from "../../domain/value-objects/snapshots.js";

export interface CustomerSnapshotProviderPort {
  getSnapshot(customerId: CustomerId): Promise<CustomerSnapshot>;
}

export interface CompanySnapshotProviderPort {
  getSnapshot(companyId: CompanyId): Promise<CompanySnapshot>;
}

export interface LegalSnapshotProviderPort {
  getSnapshot(companyId: CompanyId): Promise<LegalSnapshot>;
}
