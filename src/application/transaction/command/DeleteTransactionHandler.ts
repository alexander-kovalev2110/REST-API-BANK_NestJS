import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeleteTransactionCommand } from './DeleteTransactionCommand';
import { TransactionListView } from '../DTO/TransactionListView';
import type { TransactionRepository } from '../../../domain/transaction/TransactionRepository';
import { TransactionNotFoundException } from '../../../domain/transaction/exceptions/TransactionNotFoundException';
import { Inject } from '@nestjs/common';

@CommandHandler(DeleteTransactionCommand)
export class DeleteTransactionHandler
  implements ICommandHandler<DeleteTransactionCommand, TransactionListView>
{
  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepository: TransactionRepository,
  ) {}

  async execute(
    command: DeleteTransactionCommand,
  ): Promise<TransactionListView> {
    const transaction = await this.transactionRepository.findById(
      command.transactionId,
    );
    if (!transaction) {
      throw new TransactionNotFoundException(command.transactionId);
    }

    if (transaction.getCustomer().getId() !== command.customer.getId()) {
      throw new TransactionNotFoundException(command.transactionId);
    }

    const deleted = await this.transactionRepository.deleteOwned(
      command.transactionId,
      command.customer.getId()!,
    );
    if (!deleted) {
      throw new TransactionNotFoundException(command.transactionId);
    }

    return new TransactionListView([], 0);
  }
}
