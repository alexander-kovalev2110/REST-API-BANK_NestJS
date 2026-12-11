import { IsNotEmpty, IsNumber, IsPositive, Max } from 'class-validator';

export class AmountTransactionRequest {
  @IsNotEmpty({ message: 'Amount is required.' })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Amount must be a number with no more than two decimal places.' })
  @IsPositive({ message: 'Amount must be greater than zero.' })
  @Max(999999999999.99, { message: 'Amount exceeds the supported maximum.' })
  public amount!: number;
}
