/**
 * Reads one customer billing profile through the query side.
 */
import { NotFoundError } from "../../../../../shared/application/errors/not-found.error.js";
import type { CustomerReadRepositoryPort } from "../../ports/customer-read-repository.port.js";
import type { CustomerReadModel } from "../../read-models/customer.read-model.js";

export class GetCustomerUseCase {
  constructor(private readonly customers: CustomerReadRepositoryPort) {}

  /**
   * Converts missing storage records into the shared application error contract.
   */
  async execute(id: string): Promise<CustomerReadModel> {
    const customer = await this.customers.findById(id);
    if (!customer) throw new NotFoundError("Customer", id);
    return customer;
  }
}
