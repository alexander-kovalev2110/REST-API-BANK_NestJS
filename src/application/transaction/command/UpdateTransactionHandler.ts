import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateTransactionCommand } from './UpdateTransactionCommand';
import { TransactionView } from '../DTO/TransactionView';
import { TransactionListView } from '../DTO/TransactionListView';
import type { TransactionRepository } from '../../../domain/transaction/TransactionRepository';
import { TransactionNotFoundException } from '../../../domain/transaction/exceptions/TransactionNotFoundException';
import { AccessDeniedException } from '../../../domain/shared/AccessDeniedException';
import { Inject } from '@nestjs/common';

@CommandHandler(UpdateTransactionCommand)
export class UpdateTransactionHandler
  implements ICommandHandler<UpdateTransactionCommand, TransactionListView>
{
  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepository: TransactionRepository,
  ) {}

  async execute(
    command: UpdateTransactionCommand,
  ): Promise<TransactionListView> {
    const transaction = await this.transactionRepository.findById(
      command.transactionId,
    );
    if (!transaction) {
      throw new TransactionNotFoundException(command.transactionId);
    }

    if (transaction.getCustomer().getId() !== command.customer.getId()) {
      throw new AccessDeniedException(
        'Cannot update transaction of another customer.',
      );
    }

    transaction.changeAmount(command.amount);

    const saved = await this.transactionRepository.save(transaction);

    const view = new TransactionView(
      saved.getId()!,
      saved.getCustomer().getId()!,
      saved.getAmount(),
      saved.getDate().toISOString().split('T')[0],
    );

    return new TransactionListView([view], 1);
  }
}
