import { IsString } from 'class-validator';

export class AddRoleDto {
  @IsString()
  email: string;

  @IsString()
  roleId: string;

  @IsString()
  appId: string;
}
