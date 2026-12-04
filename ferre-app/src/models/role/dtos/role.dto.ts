import { Type } from 'class-transformer';
import { PermissionDto } from './permission.dto';

export class RoleDto {
  id: string;

  name: string;

  @Type(() => PermissionDto)
  permissions: PermissionDto[];
}
