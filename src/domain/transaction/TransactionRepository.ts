import { Transaction } from './Transaction';

export interface TransactionRepository {
  findById(id: number): Promise<Transaction | null>;
  save(transaction: Transaction): Promise<Transaction>;
  updateOwned(transaction: Transaction, customerId: number): Promise<Transaction | null>;
  deleteOwned(id: number, customerId: number): Promise<boolean>;
}
