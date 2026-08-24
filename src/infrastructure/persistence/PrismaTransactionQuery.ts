import { Injectable } from '@nestjs/common';
import { TransactionQuery } from '../../application/transaction/service/TransactionQuery';
import { TransactionView } from '../../application/transaction/DTO/TransactionView';
import { TransactionNotFoundException } from '../../domain/transaction/exceptions/TransactionNotFoundException';
import { AccessDeniedException } from '../../domain/shared/AccessDeniedException';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class PrismaTransactionQuery implements TransactionQuery {
  constructor(private readonly prisma: PrismaService) {}

  public async getById(id: number, customerId: number): Promise<TransactionView> {
    const record = await this.prisma.transactions.findUnique({
      where: { id },
    });
    if (!record) {
      throw new TransactionNotFoundException(id);
    }

    if (record.customer_id !== customerId) {
      throw new AccessDeniedException("Cannot view transaction of another customer.");
    }

    return new TransactionView(
      record.id,
      record.customer_id,
      record.amount,
      record.date.toISOString()
    );
  }
}
