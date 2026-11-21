import { IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class AmountTransactionRequest {
  @IsNotEmpty({ message: 'Amount is required.' })
  @IsNumber({}, { message: 'Amount must be a numeric.' })
  @IsPositive({ message: 'Amount must be greater than zero.' })
  public amount!: number;
}
