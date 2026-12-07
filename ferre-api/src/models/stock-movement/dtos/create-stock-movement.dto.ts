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
} from 'class-validator';
import { StockMovementTypeEnum } from '../stock-movement-type.enum';

export class CreateStockMovementDto {
  @ApiProperty({
    description: 'Article ID',
    example: 'uuid-article-id',
    type: String,
  })
  @IsNotEmpty()
  @IsUUID()
  articleId: string;

  @ApiProperty({
    description:
      'Movement type. Entry and Exit require a positive quantity; Adjustment accepts a signed quantity.',
    enum: StockMovementTypeEnum,
    example: StockMovementTypeEnum.Entry,
  })
  @IsNotEmpty()
  @IsEnum(StockMovementTypeEnum)
  type: StockMovementTypeEnum;

  @ApiProperty({
    description:
      'Movement quantity. Positive for Entry/Exit; signed for Adjustment.',
    example: 10,
    type: Number,
  })
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  quantity: number;

  @ApiProperty({
    description: 'Movement reason or reference',
    example: 'Compra a proveedor',
    type: String,
    maxLength: 500,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Transform(({ value }) => value?.trim())
  reason?: string;

  @ApiProperty({
    description:
      'Optional customer ID. Only allowed for exit movements and requires StockMovement.Create permission.',
    example: 'uuid-customer-id',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  customerId?: string;
}
