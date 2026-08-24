import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetTransactionListQuery } from './GetTransactionListQuery';
import { TransactionListView } from '../DTO/TransactionListView';
import type { TransactionListQuery } from '../service/TransactionListQuery';
import { Inject } from '@nestjs/common';

@QueryHandler(GetTransactionListQuery)
export class GetTransactionListHandler implements IQueryHandler<GetTransactionListQuery> {
  constructor(
    @Inject('TransactionListQuery')
    private readonly transactionListQuery: TransactionListQuery,
  ) {}

  async execute(query: GetTransactionListQuery): Promise<TransactionListView> {
    return this.transactionListQuery.getList(
      query.customer.getId()!,
      query.amount,
      query.date,
      query.page,
      query.limit,
    );
  }
}
