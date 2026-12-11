import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateTransactionCommand } from './CreateTransactionCommand';
import { TransactionView } from '../DTO/TransactionView';
import { TransactionListView } from '../DTO/TransactionListView';
import { Transaction } from '../../../domain/transaction/Transaction';
import type { TransactionRepository } from '../../../domain/transaction/TransactionRepository';
import { Inject } from '@nestjs/common';

@CommandHandler(CreateTransactionCommand)
export class CreateTransactionHandler
  implements ICommandHandler<CreateTransactionCommand, TransactionListView>
{
  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepository: TransactionRepository,
  ) {}

  async execute(command: CreateTransactionCommand): Promise<TransactionListView> {
    const transaction = new Transaction(command.customer, command.amount);

    const saved = await this.transactionRepository.save(transaction);

    const view = new TransactionView(
      saved.getId()!,
      saved.getCustomer().getId()!,
      saved.getAmount(),
      saved.getDate().toISOString(),
    );
    return new TransactionListView([view], 1);
  }
}
