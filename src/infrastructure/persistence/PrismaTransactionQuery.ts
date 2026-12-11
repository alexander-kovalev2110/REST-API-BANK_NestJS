import { Injectable } from '@nestjs/common';
import { TransactionQuery } from '../../application/transaction/service/TransactionQuery';
import { TransactionView } from '../../application/transaction/DTO/TransactionView';
import { TransactionListView } from '../../application/transaction/DTO/TransactionListView';
import { TransactionNotFoundException } from '../../domain/transaction/exceptions/TransactionNotFoundException';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class PrismaTransactionQuery implements TransactionQuery {
  constructor(private readonly prisma: PrismaService) {}

  public async getById(
    id: number,
    customerId: number,
  ): Promise<TransactionListView> {
    const record = await this.prisma.transactions.findFirst({
      where: { id, customer_id: customerId },
    });
    if (!record) {
      throw new TransactionNotFoundException(id);
    }

    const view = new TransactionView(
      record.id,
      record.customer_id,
      Number(record.amount),
      record.date.toISOString(),
    );

    return new TransactionListView([view], 1);
  }
}
