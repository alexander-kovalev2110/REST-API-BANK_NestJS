import { IsOptional, IsNumber, IsPositive, IsDateString, Max, Matches } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterTransactionRequestDto {
  @IsOptional()
  @IsDateString({ strict: true }, { message: 'Date must be a valid ISO date.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Date must use YYYY-MM-DD format.' })
  public date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Amount must have no more than two decimal places.' })
  @IsPositive({ message: 'Amount must be greater than zero.' })
  @Max(999999999999.99, { message: 'Amount exceeds the supported maximum.' })
  public amount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Page must be a numeric.' })
  @IsPositive({ message: 'Page must be greater than zero.' })
  @Max(100000, { message: 'Page is too large.' })
  public page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Limit must be a numeric.' })
  @IsPositive({ message: 'Limit must be greater than zero.' })
  @Max(100, { message: 'Limit must not exceed 100.' })
  public limit?: number;
}
