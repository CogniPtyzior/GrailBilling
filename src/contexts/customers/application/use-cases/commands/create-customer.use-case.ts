/**
 * Creates customer billing identity data.
 */
import crypto from "node:crypto";
import type { CustomerRepositoryPort } from "../../../domain/repositories/customer.repository.port.js";
import { Customer } from "../../../domain/entities/customer.entity.js";
import type { CreateCustomerCommand } from "../../commands/create-customer.command.js";
import type { CustomerReadModel } from "../../read-models/customer.read-model.js";
import { customerToReadModel } from "../../services/customer-read-model.mapper.js";

export class CreateCustomerUseCase {
  constructor(private readonly customers: CustomerRepositoryPort) {}

  /**
   * Keeps HTTP validation outside the use case; the command is already application input.
   */
  async execute(command: CreateCustomerCommand): Promise<CustomerReadModel> {
    const customer = Customer.create({
      id: command.id ?? crypto.randomUUID(),
      name: command.name,
      email: command.email,
      billingAddress: command.billingAddress
    });
    await this.customers.save(customer);
    return customerToReadModel(customer);
  }
}
