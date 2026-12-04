import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class PaginationDto {
  @ApiProperty({
    description: 'Current page number (0-based)',
    example: 0,
    type: Number,
    minimum: 0,
    required: false,
    default: 0,
  })
  @Min(0)
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  currentPage?: number = 0;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
    type: Number,
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  pageSize?: number;
}
