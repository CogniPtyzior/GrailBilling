/**
 * Lists customers for invoice creation workflows.
 */
import type { CustomerReadRepositoryPort } from "../../ports/customer-read-repository.port.js";
import type { CustomerReadModel } from "../../read-models/customer.read-model.js";

export class ListCustomersUseCase {
  constructor(private readonly customers: CustomerReadRepositoryPort) {}

  /**
   * Returns read models only; no domain aggregate is needed for listing.
   */
  async execute(): Promise<CustomerReadModel[]> {
    return this.customers.findMany();
  }
}
