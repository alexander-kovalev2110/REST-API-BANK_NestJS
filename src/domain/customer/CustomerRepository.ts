import { Customer } from './Customer';

export interface CustomerRepository {
  findByName(name: string): Promise<Customer | null>;
  findById(id: number): Promise<Customer | null>;
  save(customer: Customer): Promise<Customer>;
}
