import { RoleEnum } from '../../models/role/role.enum';

export class DecodedTokenDto {
  id: string;

  email: string;

  roleId: string;

  roleName: RoleEnum;

  refreshToken?: string;
}
