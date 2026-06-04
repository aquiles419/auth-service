import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  Matches,
} from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Email deve ser válido' })
  email: string;

  @IsString({ message: 'Senha deve ser uma string' })
  @MinLength(8, { message: 'Senha deve ter pelo menos 8 caracteres' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 caractere especial',
  })
  password: string;

  @IsOptional()
  @IsString({ message: 'Nome deve ser uma string' })
  firstName?: string;

  @IsOptional()
  @IsString({ message: 'CPF deve ser uma string' })
  CPF?: string;

  @IsOptional()
  @IsString({ message: 'ID externo deve ser uma string' })
  externalId?: string;

  @IsOptional()
  @IsString({ message: 'Sobrenome deve ser uma string' })
  lastName?: string;

  @IsOptional()
  @IsString({ message: 'Organização deve ser uma string' })
  organizationId?: string;

  @IsOptional()
  @IsString({ message: 'Pessoa deve ser uma string' })
  personId?: string;

  @IsOptional()
  @IsString({ message: 'Registro deve ser uma string' })
  registerId?: string;

  @IsString({ message: 'Role deve ser uma string' })
  roleId: string;

  @IsString({ message: 'App deve ser uma string' })
  appId: string;
}
