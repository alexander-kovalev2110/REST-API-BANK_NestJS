import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateTransactionCommand } from './UpdateTransactionCommand';
import { TransactionView } from '../DTO/TransactionView';
import type { TransactionRepository } from '../../../domain/transaction/TransactionRepository';
import { TransactionNotFoundException } from '../../../domain/transaction/exceptions/TransactionNotFoundException';
import { AccessDeniedException } from '../../../domain/shared/AccessDeniedException';
import { Inject } from '@nestjs/common';

@CommandHandler(UpdateTransactionCommand)
export class UpdateTransactionHandler implements ICommandHandler<UpdateTransactionCommand> {
  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepository: TransactionRepository,
  ) {}

  async execute(command: UpdateTransactionCommand): Promise<TransactionView> {
    const transaction = await this.transactionRepository.findById(command.transactionId);
    if (!transaction) {
      throw new TransactionNotFoundException(command.transactionId);
    }

    if (transaction.getCustomer().getId() !== command.customer.getId()) {
      throw new AccessDeniedException('Cannot update transaction of another customer.');
    }

    transaction.changeAmount(command.amount);

    const saved = await this.transactionRepository.save(transaction);

    return new TransactionView(
      saved.getId()!,
      saved.getCustomer().getId()!,
      saved.getAmount(),
      saved.getDate().toISOString(),
    );
  }
}
