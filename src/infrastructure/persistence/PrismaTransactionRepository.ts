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
      include: { customers: { select: { id: true, name: true } } },
    });
    if (!record) return null;

    const customer = new Customer(record.customers.name, undefined, record.customers.id);
    return new Transaction(customer, Number(record.amount), record.date, record.id);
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
        include: { customers: { select: { id: true, name: true } } },
      });
      const customer = new Customer(record.customers.name, undefined, record.customers.id);
      return new Transaction(customer, Number(record.amount), record.date, record.id);
    } else {
      const record = await this.prisma.transactions.create({
        data: {
          amount: transaction.getAmount(),
          customer_id: transaction.getCustomer().getId()!,
          date: transaction.getDate(),
        },
        include: { customers: { select: { id: true, name: true } } },
      });
      const customer = new Customer(record.customers.name, undefined, record.customers.id);
      return new Transaction(customer, Number(record.amount), record.date, record.id);
    }
  }

  public async updateOwned(
    transaction: Transaction,
    customerId: number,
  ): Promise<Transaction | null> {
    const id = transaction.getId();
    if (id === undefined) return null;

    const result = await this.prisma.transactions.updateMany({
      where: { id, customer_id: customerId },
      data: { amount: transaction.getAmount(), date: transaction.getDate() },
    });
    if (result.count === 0) return null;

    const record = await this.prisma.transactions.findFirst({
      where: { id, customer_id: customerId },
      include: { customers: { select: { id: true, name: true } } },
    });
    if (!record) return null;
    const customer = new Customer(record.customers.name, undefined, record.customers.id);
    return new Transaction(customer, Number(record.amount), record.date, record.id);
  }

  public async deleteOwned(id: number, customerId: number): Promise<boolean> {
    const result = await this.prisma.transactions.deleteMany({
      where: { id, customer_id: customerId },
    });
    return result.count > 0;
  }

}
