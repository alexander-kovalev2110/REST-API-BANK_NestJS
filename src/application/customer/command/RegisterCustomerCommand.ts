export class RegisterCustomerCommand {
  constructor(
    public readonly name: string,
    public readonly password?: string,
  ) {}
}
