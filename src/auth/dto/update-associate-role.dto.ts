import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class UpdateAssociateRoleDto {
  @IsNotEmpty()
  @IsEmail({}, { message: 'Formato de email inválido' })
  email: string;

  @IsNotEmpty()
  @IsString()
  @Length(8, 8, { message: 'Matricula deve ter 8 caracteres' })
  registerId: string;

  @IsNotEmpty()
  @IsString()
  appId: string;

  @IsNotEmpty()
  @IsString()
  roleId: string;
}
