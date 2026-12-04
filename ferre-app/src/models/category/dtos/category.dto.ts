import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';

export class CategoryDto {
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
    description: 'Creation date',
    type: Date,
  })
  createdAt?: Date;

  @ApiProperty({
    description: 'Last update date',
    type: Date,
  })
  updatedAt?: Date;

  @ApiHideProperty()
  @Exclude()
  deletedAt?: Date;
}
