import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CategoryTreeDto {
  @ApiProperty({
    description: 'Category unique identifier',
    example: 'uuid-category-id',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'Category name',
    example: 'Herramientas',
    type: String,
  })
  name: string;

  @ApiProperty({
    description: 'Category description',
    example: 'Herramientas manuales y eléctricas',
    type: String,
    required: false,
  })
  description?: string;

  @ApiProperty({
    description: 'Parent category ID',
    example: 'uuid-parent-category-id',
    type: String,
    required: false,
  })
  parentId?: string;

  @ApiProperty({
    description: 'Child categories',
    type: () => [CategoryTreeDto],
  })
  @Type(() => CategoryTreeDto)
  children: CategoryTreeDto[];
}
