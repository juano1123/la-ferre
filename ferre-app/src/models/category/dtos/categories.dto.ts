import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CategoryDto } from './category.dto';

export class CategoriesDto {
  @ApiProperty({
    description: 'List of categories',
    type: [CategoryDto],
  })
  @Type(() => CategoryDto)
  items: CategoryDto[];

  @ApiProperty({
    description: 'Total number of categories',
    example: 10,
    type: Number,
  })
  count: number;
}
