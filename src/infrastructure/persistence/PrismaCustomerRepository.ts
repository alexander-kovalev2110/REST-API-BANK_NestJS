import { Injectable } from '@nestjs/common';
import { CustomerRepository } from '../../domain/customer/CustomerRepository';
import { Customer } from '../../domain/customer/Customer';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class PrismaCustomerRepository implements CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async findByName(name: string): Promise<Customer | null> {
    const record = await this.prisma.customers.findUnique({ where: { name } });
    if (!record) return null;
    return new Customer(record.name, record.pw, record.id);
  }

  public async findById(id: number): Promise<Customer | null> {
    const record = await this.prisma.customers.findUnique({ where: { id } });
    if (!record) return null;
    return new Customer(record.name, record.pw, record.id);
  }

  public async save(customer: Customer): Promise<Customer> {
    const id = customer.getId();
    if (id !== undefined) {
      const record = await this.prisma.customers.update({
        where: { id },
        data: {
          name: customer.getName(),
          pw: customer.getPassword() || '',
        },
      });
      return new Customer(record.name, record.pw, record.id);
    } else {
      const record = await this.prisma.customers.create({
        data: {
          name: customer.getName(),
          pw: customer.getPassword() || '',
        },
      });
      return new Customer(record.name, record.pw, record.id);
    }
  }
}
