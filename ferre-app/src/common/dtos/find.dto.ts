import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class FindDto extends PaginationDto {
  @ApiProperty({
    description: 'Search term to filter results',
    example: 'john',
    type: String,
    required: false,
  })
  @IsString()
  @IsOptional()
  search?: string = '';

  @ApiProperty({
    description: 'Comma-separated list of fields to search in',
    example: 'firstName,lastName,email',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (Array.isArray(value)) return value.map((value) => value.trim());
    return value?.split(',');
  })
  searchFields?: string[] = [];

  @Exclude()
  conditions?: Record<string, string | boolean | number> = null;
}
