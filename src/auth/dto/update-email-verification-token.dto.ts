import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class UpdateEmailVerificationTokenDto {
  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  appId: string;
}
