import { Customer } from '../../../domain/customer/Customer';

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  isValid(customer: Customer, password: string): Promise<boolean>;
}
