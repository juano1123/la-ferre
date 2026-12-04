import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'StrongPassword123!',
    type: String,
    minLength: 6,
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  password: string;
}
