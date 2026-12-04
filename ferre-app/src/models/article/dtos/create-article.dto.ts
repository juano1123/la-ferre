import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { UnitOfMeasureEnum } from '../unit-of-measure.enum';

export class CreateArticleDto {
  @ApiProperty({
    description: 'Article SKU',
    example: 'HAM-001',
    type: String,
    maxLength: 100,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  sku: string;

  @ApiProperty({
    description: 'Article name',
    example: 'Martillo de acero',
    type: String,
    maxLength: 300,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(300)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiProperty({
    description: 'Article description',
    example: 'Martillo con mango de madera',
    type: String,
    maxLength: 1000,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @ApiProperty({
    description: 'Category ID',
    example: 'uuid-category-id',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({
    description: 'Unit of measure',
    enum: UnitOfMeasureEnum,
    example: UnitOfMeasureEnum.Unit,
  })
  @IsNotEmpty()
  @IsEnum(UnitOfMeasureEnum)
  unitOfMeasure: UnitOfMeasureEnum;

  @ApiProperty({
    description: 'Cost price',
    example: 1500.5,
    type: Number,
    minimum: 0,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  costPrice: number;

  @ApiProperty({
    description: 'Sale price',
    example: 2200,
    type: Number,
    minimum: 0,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  salePrice: number;

  @ApiProperty({
    description: 'Minimum stock before an alert is raised',
    example: 5,
    type: Number,
    minimum: 0,
    required: false,
    default: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  minStock?: number;
}
