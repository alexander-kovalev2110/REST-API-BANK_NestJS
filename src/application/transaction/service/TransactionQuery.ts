import { TransactionListView } from '../DTO/TransactionListView';

export interface TransactionQuery {
  getById(id: number, customerId: number): Promise<TransactionListView>;
}
