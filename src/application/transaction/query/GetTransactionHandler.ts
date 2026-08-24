import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetTransactionQuery } from './GetTransactionQuery';
import { TransactionView } from '../DTO/TransactionView';
import type { TransactionQuery } from '../service/TransactionQuery';
import { Inject } from '@nestjs/common';

@QueryHandler(GetTransactionQuery)
export class GetTransactionHandler implements IQueryHandler<GetTransactionQuery> {
  constructor(
    @Inject('TransactionQuery')
    private readonly transactionQuery: TransactionQuery,
  ) {}

  async execute(query: GetTransactionQuery): Promise<TransactionView> {
    return this.transactionQuery.getById(query.transactionId, query.customer.getId()!);
  }
}
