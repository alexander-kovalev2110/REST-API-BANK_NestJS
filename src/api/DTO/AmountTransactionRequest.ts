import { IsNotEmpty, IsNumber, IsPositive } from "class-validator";

export class AmountTransactionRequest {
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  public amount!: number;
}
