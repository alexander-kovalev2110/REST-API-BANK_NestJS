import { TransactionView } from './TransactionView';

export class TransactionListView {
  constructor(
    public readonly transactions: TransactionView[],
    public readonly total: number,
  ) {}
}
