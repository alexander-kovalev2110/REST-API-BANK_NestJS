import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetTransactionQuery } from './GetTransactionQuery';
import { TransactionListView } from '../DTO/TransactionListView';
import type { TransactionQuery } from '../service/TransactionQuery';
import { Inject } from '@nestjs/common';

@QueryHandler(GetTransactionQuery)
export class GetTransactionHandler
  implements IQueryHandler<GetTransactionQuery, TransactionListView>
{
  constructor(
    @Inject('TransactionQuery')
    private readonly transactionQuery: TransactionQuery,
  ) {}

  async execute(query: GetTransactionQuery): Promise<TransactionListView> {
    return this.transactionQuery.getById(
      query.transactionId,
      query.customer.getId()!,
    );
  }
}
