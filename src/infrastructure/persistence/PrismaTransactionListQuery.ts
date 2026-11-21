import { Injectable } from '@nestjs/common';
import { TransactionListQuery } from '../../application/transaction/service/TransactionListQuery';
import { TransactionListView } from '../../application/transaction/DTO/TransactionListView';
import { TransactionView } from '../../application/transaction/DTO/TransactionView';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class PrismaTransactionListQuery implements TransactionListQuery {
  constructor(private readonly prisma: PrismaService) {}

  public async getList(
    customerId: number,
    amount: number | null,
    date: Date | null,
    page: number,
    limit: number,
  ): Promise<TransactionListView> {
    const where: any = {
      customer_id: customerId,
    };

    if (amount !== null) {
      where.amount = amount;
    }

    if (date !== null) {
      const startOfDay = new Date(date);
      startOfDay.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setUTCHours(23, 59, 59, 999);
      where.date = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      this.prisma.transactions.findMany({
        where,
        orderBy: { date: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.transactions.count({ where }),
    ]);

    const views = records.map(
      (record) =>
        new TransactionView(
          record.id,
          record.customer_id,
          record.amount,
          record.date.toISOString().split('T')[0],
        ),
    );

    return new TransactionListView(views, total);
  }
}
