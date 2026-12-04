import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class StockBalanceByCategoryDto {
  @ApiProperty({
    description: 'Category ID',
    example: 'uuid-category-id',
    type: String,
    required: false,
  })
  categoryId?: string;

  @ApiProperty({
    description: 'Category name',
    example: 'Herramientas',
    type: String,
    required: false,
  })
  categoryName?: string;

  @ApiProperty({
    description: 'Number of articles in the category',
    example: 15,
    type: Number,
  })
  totalArticles: number;

  @ApiProperty({
    description: 'Total stock units in the category',
    example: 120.5,
    type: Number,
  })
  totalUnits: number;

  @ApiProperty({
    description: 'Total stock value in the category',
    example: 180750.25,
    type: Number,
  })
  totalValue: number;
}

export class StockBalanceDto {
  @ApiProperty({
    description: 'Number of articles',
    example: 100,
    type: Number,
  })
  totalArticles: number;

  @ApiProperty({
    description: 'Total stock units',
    example: 1200,
    type: Number,
  })
  totalUnits: number;

  @ApiProperty({
    description: 'Total stock value',
    example: 1500000.75,
    type: Number,
  })
  totalValue: number;

  @ApiProperty({
    description: 'Stock balance grouped by category',
    type: [StockBalanceByCategoryDto],
  })
  @Type(() => StockBalanceByCategoryDto)
  byCategory: StockBalanceByCategoryDto[];
}
