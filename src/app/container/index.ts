/**
 * Application composition root aggregating all bounded context containers.
 */
import { createBillingContainer } from "./billing.container.js";
import { createAuthContainer } from "./auth.container.js";
import { createCatalogContainer } from "./catalog.container.js";
import { createCompanyContainer } from "./company.container.js";
import { createCustomerContainer } from "./customer.container.js";
import { createReferenceDataContainer } from "./reference-data.container.js";

export function createContainer() {
  return {
    auth: createAuthContainer(),
    billing: createBillingContainer(),
    catalog: createCatalogContainer(),
    companies: createCompanyContainer(),
    customers: createCustomerContainer(),
    referenceData: createReferenceDataContainer()
  };
}
