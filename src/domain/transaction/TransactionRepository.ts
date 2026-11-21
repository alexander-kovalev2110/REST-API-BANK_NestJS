import { Transaction } from './Transaction';

export interface TransactionRepository {
  findById(id: number): Promise<Transaction | null>;
  save(transaction: Transaction): Promise<Transaction>;
  delete(transaction: Transaction): Promise<void>;
}
