import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    description: 'User first name',
    example: 'John',
    type: String,
    minLength: 1,
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim())
  firstName: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Doe',
    type: String,
    minLength: 1,
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim())
  lastName: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
    type: String,
    format: 'email',
  })
  @IsNotEmpty()
  @IsEmail()
  @Transform(({ value }) => value?.trim())
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'StrongPassword123!',
    type: String,
    minLength: 6,
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim())
  password: string;

  @ApiProperty({
    description: 'Role ID to assign to the user',
    example: 'uuid-role-id',
    type: String,
    required: false,
  })
  @IsOptional()
  roleId?: string;
}
