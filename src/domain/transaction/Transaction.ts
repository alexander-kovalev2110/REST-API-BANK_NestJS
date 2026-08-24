import { Customer } from "../customer/Customer";

export class Transaction {
  private id?: number;
  private customer: Customer;
  private amount: number;
  private date: Date;

  constructor(customer: Customer, amount: number, date?: Date, id?: number) {
    this.customer = customer;
    this.amount = amount;
    this.date = date ?? new Date();
    this.id = id;
  }

  public getId(): number | undefined {
    return this.id;
  }

  public getCustomer(): Customer {
    return this.customer;
  }

  public getAmount(): number {
    return this.amount;
  }

  public getDate(): Date {
    return this.date;
  }

  public changeAmount(amount: number): void {
    this.amount = amount;
  }
}
