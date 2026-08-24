export class LoginCustomerCommand {
  constructor(
    public readonly name: string,
    public readonly password?: string,
  ) {}
}
