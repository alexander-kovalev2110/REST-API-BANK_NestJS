import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { LoginCustomerCommand } from './LoginCustomerCommand';
import { Customer } from '../../../domain/customer/Customer';
import type { CustomerRepository } from '../../../domain/customer/CustomerRepository';
import type { PasswordHasher } from '../service/PasswordHasher';
import { CustomerNotFoundException } from '../../../domain/customer/exceptions/CustomerNotFoundException';
import { InvalidCredentialsException } from '../../../domain/customer/exceptions/InvalidCredentialsException';
import { Inject } from '@nestjs/common';

@CommandHandler(LoginCustomerCommand)
export class LoginCustomerHandler implements ICommandHandler<LoginCustomerCommand> {
  constructor(
    @Inject('CustomerRepository')
    private readonly customerRepository: CustomerRepository,
    @Inject('PasswordHasher')
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(command: LoginCustomerCommand): Promise<Customer> {
    const customer = await this.customerRepository.findByName(command.name);
    if (!customer) {
      throw new CustomerNotFoundException();
    }

    if (command.password) {
      const isValid = await this.passwordHasher.isValid(
        customer,
        command.password,
      );
      if (!isValid) {
        throw new InvalidCredentialsException();
      }
    } else {
      throw new InvalidCredentialsException();
    }

    return customer;
  }
}
