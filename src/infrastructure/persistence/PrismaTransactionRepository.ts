import { Injectable } from '@nestjs/common';
import { TransactionRepository } from '../../domain/transaction/TransactionRepository';
import { Transaction } from '../../domain/transaction/Transaction';
import { Customer } from '../../domain/customer/Customer';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class PrismaTransactionRepository implements TransactionRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async findById(id: number): Promise<Transaction | null> {
    const record = await this.prisma.transactions.findUnique({
      where: { id },
      include: { customers: true },
    });
    if (!record) return null;

    const customer = new Customer(
      record.customers.name,
      record.customers.pw,
      record.customers.id,
    );
    return new Transaction(customer, record.amount, record.date, record.id);
  }

  public async save(transaction: Transaction): Promise<Transaction> {
    const id = transaction.getId();
    if (id !== undefined) {
      const record = await this.prisma.transactions.update({
        where: { id },
        data: {
          amount: transaction.getAmount(),
          customer_id: transaction.getCustomer().getId()!,
          date: transaction.getDate(),
        },
        include: { customers: true },
      });
      const customer = new Customer(
        record.customers.name,
        record.customers.pw,
        record.customers.id,
      );
      return new Transaction(customer, record.amount, record.date, record.id);
    } else {
      const record = await this.prisma.transactions.create({
        data: {
          amount: transaction.getAmount(),
          customer_id: transaction.getCustomer().getId()!,
          date: transaction.getDate(),
        },
        include: { customers: true },
      });
      const customer = new Customer(
        record.customers.name,
        record.customers.pw,
        record.customers.id,
      );
      return new Transaction(customer, record.amount, record.date, record.id);
    }
  }

  public async delete(transaction: Transaction): Promise<void> {
    await this.prisma.transactions.delete({
      where: { id: transaction.getId()! },
    });
  }
}
