import { IsOptional, IsNumber, IsPositive, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterTransactionRequestDto {
  @IsOptional()
  @IsString()
  public date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Amount must be a numeric.' })
  @IsPositive({ message: 'Amount must be greater than zero.' })
  public amount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Page must be a numeric.' })
  @IsPositive({ message: 'Page must be greater than zero.' })
  public page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Limit must be a numeric.' })
  @IsPositive({ message: 'Limit must be greater than zero.' })
  public limit?: number;
}
