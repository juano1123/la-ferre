import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { Exclude, Type } from 'class-transformer';
import { CategoryDto } from '../../category/dtos/category.dto';
import { UnitOfMeasureEnum } from '../unit-of-measure.enum';

export class ArticleDto {
  @ApiProperty({
    description: 'Article unique identifier',
    example: 'uuid-article-id',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'Article SKU',
    example: 'HAM-001',
    type: String,
  })
  sku: string;

  @ApiProperty({
    description: 'Article name',
    example: 'Martillo de acero',
    type: String,
  })
  name: string;

  @ApiProperty({
    description: 'Article description',
    example: 'Martillo con mango de madera',
    type: String,
    required: false,
  })
  description?: string;

  @ApiProperty({
    description: 'Category ID',
    example: 'uuid-category-id',
    type: String,
    required: false,
  })
  categoryId?: string;

  @ApiProperty({
    description: 'Category information',
    type: () => CategoryDto,
    required: false,
  })
  @Type(() => CategoryDto)
  category?: CategoryDto;

  @ApiProperty({
    description: 'Unit of measure',
    enum: UnitOfMeasureEnum,
    example: UnitOfMeasureEnum.Unit,
  })
  unitOfMeasure: UnitOfMeasureEnum;

  @ApiProperty({
    description: 'Cost price',
    example: 1500.5,
    type: Number,
  })
  costPrice: number;

  @ApiProperty({
    description: 'Sale price',
    example: 2200,
    type: Number,
  })
  salePrice: number;

  @ApiProperty({
    description: 'Minimum stock before an alert is raised',
    example: 5,
    type: Number,
  })
  minStock: number;

  @ApiProperty({
    description: 'Current stock',
    example: 12.5,
    type: Number,
  })
  currentStock: number;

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
