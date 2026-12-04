import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { Exclude, Type } from 'class-transformer';
import { RoleDto } from 'src/models/role/dtos/role.dto';

export class UserDto {
  @ApiProperty({
    description: 'User unique identifier',
    example: 'uuid-user-id',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'User first name',
    example: 'John',
    type: String,
  })
  firstName: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Doe',
    type: String,
  })
  lastName: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
    type: String,
    format: 'email',
  })
  email: string;

  @ApiProperty({
    description: 'User role information',
    type: () => RoleDto,
  })
  @Type(() => RoleDto)
  role: RoleDto;

  @ApiHideProperty()
  @Exclude()
  password?: string;

  @ApiHideProperty()
  @Exclude()
  deletedAt?: Date;
}
