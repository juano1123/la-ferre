import { Type } from 'class-transformer';
import { UserDto } from './user.dto';

export class UsersDto {
  @Type(() => UserDto)
  items: UserDto[];

  count: number;
}
