import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RegisterCustomerCommand } from './RegisterCustomerCommand';
import { Customer } from '../../../domain/customer/Customer';
import type { CustomerRepository } from '../../../domain/customer/CustomerRepository';
import type { PasswordHasher } from '../service/PasswordHasher';
import { CustomerAlreadyExistsException } from '../../../domain/customer/exceptions/CustomerAlreadyExistsException';
import { Inject } from '@nestjs/common';

@CommandHandler(RegisterCustomerCommand)
export class RegisterCustomerHandler implements ICommandHandler<RegisterCustomerCommand> {
  constructor(
    @Inject('CustomerRepository')
    private readonly customerRepository: CustomerRepository,
    @Inject('PasswordHasher')
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(command: RegisterCustomerCommand): Promise<Customer> {
    const existing = await this.customerRepository.findByName(command.name);
    if (existing) {
      throw new CustomerAlreadyExistsException(command.name);
    }

    const customer = new Customer(command.name);

    if (command.password) {
      const hashed = await this.passwordHasher.hash(command.password);
      customer.setPassword(hashed);
    }

    return this.customerRepository.save(customer);
  }
}
