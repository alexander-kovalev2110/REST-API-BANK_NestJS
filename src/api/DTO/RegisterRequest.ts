import { IsNotEmpty, IsString, MinLength, MaxLength, IsByteLength } from 'class-validator';

export class RegisterRequest {
  @IsNotEmpty({ message: 'Name is required.' })
  @IsString({ message: 'Name must be a string.' })
  @MinLength(3, { message: 'Name must be at least 3 characters long.' })
  @MaxLength(255, { message: 'Name must not exceed 255 characters.' })
  public name!: string;

  @IsNotEmpty({ message: 'Password is required.' })
  @IsString({ message: 'Password must be a string.' })
  @MinLength(12, { message: 'Password must be at least 12 characters long.' })
  @MaxLength(72, { message: 'Password must not exceed 72 characters.' })
  @IsByteLength(12, 72, { message: 'Password must be between 12 and 72 UTF-8 bytes.' })
  public password!: string;
}
