import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { FindDto } from '../../../common/dtos/find.dto';
import { StockMovementTypeEnum } from '../stock-movement-type.enum';

export class FindStockMovementsDto extends FindDto {
  @ApiProperty({
    description: 'Filter movements by article ID',
    example: 'uuid-article-id',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  articleId?: string;

  @ApiProperty({
    description: 'Filter movements by type',
    enum: StockMovementTypeEnum,
    required: false,
  })
  @IsOptional()
  @IsEnum(StockMovementTypeEnum)
  type?: StockMovementTypeEnum;

  @ApiProperty({
    description: 'Filter movements by customer ID',
    example: 'uuid-customer-id',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  customerId?: string;
}
