import { TransactionListView } from '../DTO/TransactionListView';

export interface TransactionListQuery {
  getList(
    customerId: number,
    amount: number | null,
    date: Date | null,
    page: number,
    limit: number,
  ): Promise<TransactionListView>;
}
