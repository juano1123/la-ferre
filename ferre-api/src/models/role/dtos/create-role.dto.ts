import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { RoleEnum } from '../role.enum';
import { CreatePermissionDto } from './create-permission.dto';

export class CreateRoleDto {
  @IsNotEmpty()
  @IsEnum(RoleEnum)
  name: RoleEnum;

  @Type(() => CreatePermissionDto)
  permissions: CreatePermissionDto[];
}
