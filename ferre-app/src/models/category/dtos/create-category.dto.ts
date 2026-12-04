import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Category name',
    example: 'Herramientas',
    type: String,
    maxLength: 300,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(300)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiProperty({
    description: 'Category description',
    example: 'Herramientas manuales y eléctricas',
    type: String,
    maxLength: 500,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @ApiProperty({
    description: 'Parent category ID',
    example: 'uuid-parent-category-id',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
