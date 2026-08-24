import { IsOptional, IsNumber, IsPositive, IsString } from "class-validator";
import { Type } from "class-transformer";

export class FilterTransactionRequestDto {
  @IsOptional()
  @IsString()
  public date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  public amount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  public page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  public limit?: number;
}
