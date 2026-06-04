import { IsString, Length } from 'class-validator';

export class FindEmailByRegisterDto {
  @IsString({ message: 'Matrícula é obrigatória' })
  @Length(7, 10, { message: 'Matrícula deve ter 7, 8 ou 10 dígitos' })
  registerId: string;
}
