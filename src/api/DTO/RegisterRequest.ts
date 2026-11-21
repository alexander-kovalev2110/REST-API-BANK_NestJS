import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterRequest {
  @IsNotEmpty({ message: 'Name is required.' })
  @IsString({ message: 'Name must be a string.' })
  @MinLength(3, { message: 'Name must be at least 3 characters long.' })
  public name!: string;

  @IsNotEmpty({ message: 'Password is required.' })
  @IsString({ message: 'Password must be a string.' })
  @MinLength(3, { message: 'Password must be at least 3 characters long.' })
  public password!: string;
}
