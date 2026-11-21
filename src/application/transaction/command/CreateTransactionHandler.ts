import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateTransactionCommand } from './CreateTransactionCommand';
import { TransactionView } from '../DTO/TransactionView';
import { Transaction } from '../../../domain/transaction/Transaction';
import type { TransactionRepository } from '../../../domain/transaction/TransactionRepository';
import { Inject } from '@nestjs/common';

@CommandHandler(CreateTransactionCommand)
export class CreateTransactionHandler
  implements ICommandHandler<CreateTransactionCommand>
{
  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepository: TransactionRepository,
  ) {}

  async execute(command: CreateTransactionCommand): Promise<TransactionView> {
    const transaction = new Transaction(command.customer, command.amount);

    const saved = await this.transactionRepository.save(transaction);

    return new TransactionView(
      saved.getId()!,
      saved.getCustomer().getId()!,
      saved.getAmount(),
      saved.getDate().toISOString().split('T')[0],
    );
  }
}
