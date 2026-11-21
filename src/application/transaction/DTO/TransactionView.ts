export class TransactionView {
  constructor(
    public readonly transactionId: number,
    public readonly customerId: number,
    public readonly amount: number,
    public readonly date: string,
  ) {}
}
