import { RegisterCustomerCommand } from './command/RegisterCustomerCommand';
import { RegisterCustomerHandler } from './command/RegisterCustomerHandler';
import { LoginCustomerCommand } from './command/LoginCustomerCommand';
import { LoginCustomerHandler } from './command/LoginCustomerHandler';
import { Customer } from '../../domain/customer/Customer';
import { CustomerRepository } from '../../domain/customer/CustomerRepository';
import { PasswordHasher } from './service/PasswordHasher';
import { CustomerAlreadyExistsException } from '../../domain/customer/exceptions/CustomerAlreadyExistsException';
import { CustomerNotFoundException } from '../../domain/customer/exceptions/CustomerNotFoundException';
import { InvalidCredentialsException } from '../../domain/customer/exceptions/InvalidCredentialsException';

describe('CustomerServiceTest', () => {
  let customerRepo: jest.Mocked<CustomerRepository>;
  let passwordHasher: jest.Mocked<PasswordHasher>;
  let registerHandler: RegisterCustomerHandler;
  let loginHandler: LoginCustomerHandler;

  beforeEach(() => {
    customerRepo = {
      findByName: jest.fn(),
      findById: jest.fn(),
      save: jest.fn(),
    };

    passwordHasher = {
      hash: jest.fn(),
      isValid: jest.fn(),
    };

    registerHandler = new RegisterCustomerHandler(customerRepo, passwordHasher);
    loginHandler = new LoginCustomerHandler(customerRepo, passwordHasher);
  });

  test('CreateCustomerSuccess', async () => {
    const command = new RegisterCustomerCommand('alex_k', 'password');

    customerRepo.findByName.mockResolvedValue(null);
    passwordHasher.hash.mockResolvedValue('hashed_password');
    customerRepo.save.mockImplementation(async (c: Customer) => {
      return new Customer(c.getName(), c.getPassword(), 1);
    });

    const customer = await registerHandler.execute(command);

    expect(customer).toBeInstanceOf(Customer);
    expect(customer.getId()).toBe(1);
    expect(customer.getName()).toBe('alex_k');
    expect(customer.getPassword()).toBe('hashed_password');
    expect(customerRepo.save).toHaveBeenCalledTimes(1);
  });

  test('CreateCustomerAlreadyExists', async () => {
    const command = new RegisterCustomerCommand('existing_user', 'password');
    const existing = new Customer('existing_user');

    customerRepo.findByName.mockResolvedValue(existing);

    await expect(registerHandler.execute(command)).rejects.toThrow(
      CustomerAlreadyExistsException,
    );
  });

  test('LoginSuccess', async () => {
    const command = new LoginCustomerCommand('alex_k', 'password');
    const customer = new Customer('alex_k', 'hashed_password', 1);

    customerRepo.findByName.mockResolvedValue(customer);
    passwordHasher.isValid.mockResolvedValue(true);

    const result = await loginHandler.execute(command);

    expect(result).toBe(customer);
  });

  test('LoginCustomerNotFound', async () => {
    const command = new LoginCustomerCommand('non_existent', 'password');

    customerRepo.findByName.mockResolvedValue(null);

    await expect(loginHandler.execute(command)).rejects.toThrow(
      CustomerNotFoundException,
    );
  });

  test('LoginInvalidCredentials', async () => {
    const command = new LoginCustomerCommand('alex_k', 'wrong_password');
    const customer = new Customer('alex_k', 'hashed_password', 1);

    customerRepo.findByName.mockResolvedValue(customer);
    passwordHasher.isValid.mockResolvedValue(false);

    await expect(loginHandler.execute(command)).rejects.toThrow(
      InvalidCredentialsException,
    );
  });
});
