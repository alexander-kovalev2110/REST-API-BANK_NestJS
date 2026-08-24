export class Customer {
  private id?: number;
  private name: string;
  private password?: string;

  constructor(name: string, password?: string, id?: number) {
    this.name = name;
    this.password = password;
    this.id = id;
  }

  public getId(): number | undefined {
    return this.id;
  }

  public getName(): string {
    return this.name;
  }

  public getPassword(): string | undefined {
    return this.password;
  }

  public setPassword(password: string): void {
    this.password = password;
  }
}
