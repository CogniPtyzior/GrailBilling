/**
 * Composition root for the Customers bounded context.
 */
import { MongooseCustomerReadRepository } from "../../contexts/customers/infrastructure/persistence/mongoose/repositories/mongoose-customer-read.repository.js";
import { MongooseCustomerRepository } from "../../contexts/customers/infrastructure/persistence/mongoose/repositories/mongoose-customer.repository.js";
import { CustomerController } from "../../contexts/customers/presentation/http/controllers/customer.controller.js";
import { CreateCustomerUseCase } from "../../contexts/customers/application/use-cases/commands/create-customer.use-case.js";
import { GetCustomerUseCase } from "../../contexts/customers/application/use-cases/queries/get-customer.use-case.js";
import { ListCustomersUseCase } from "../../contexts/customers/application/use-cases/queries/list-customers.use-case.js";

export function createCustomerContainer() {
  const repository = new MongooseCustomerRepository();
  const readRepository = new MongooseCustomerReadRepository();
  return {
    customerController: new CustomerController(
      new CreateCustomerUseCase(repository),
      new GetCustomerUseCase(readRepository),
      new ListCustomersUseCase(readRepository)
    )
  };
}
