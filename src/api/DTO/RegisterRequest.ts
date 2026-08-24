import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class RegisterRequest {
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  public name!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  public password!: string;
}
