import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { Exclude, Type } from 'class-transformer';
import { ArticleDto } from '../../article/dtos/article.dto';
import { CustomerDto } from '../../customer/dtos/customer.dto';
import { StockMovementTypeEnum } from '../stock-movement-type.enum';

export class StockMovementDto {
  @ApiProperty({
    description: 'Stock movement unique identifier',
    example: 'uuid-stock-movement-id',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'Article ID',
    example: 'uuid-article-id',
    type: String,
  })
  articleId: string;

  @ApiProperty({
    description: 'Article information',
    type: () => ArticleDto,
    required: false,
  })
  @Type(() => ArticleDto)
  article?: ArticleDto;

  @ApiProperty({
    description: 'Customer ID associated with the movement',
    example: 'uuid-customer-id',
    type: String,
    required: false,
  })
  customerId?: string;

  @ApiProperty({
    description: 'Customer information',
    type: () => CustomerDto,
    required: false,
  })
  @Type(() => CustomerDto)
  customer?: CustomerDto;

  @ApiProperty({
    description: 'Movement type',
    enum: StockMovementTypeEnum,
    example: StockMovementTypeEnum.Entry,
  })
  type: StockMovementTypeEnum;

  @ApiProperty({
    description: 'Signed quantity applied to stock',
    example: 10,
    type: Number,
  })
  quantity: number;

  @ApiProperty({
    description: 'Stock before the movement',
    example: 5,
    type: Number,
  })
  previousStock: number;

  @ApiProperty({
    description: 'Stock after the movement',
    example: 15,
    type: Number,
  })
  resultingStock: number;

  @ApiProperty({
    description: 'Movement reason or reference',
    example: 'Compra a proveedor',
    type: String,
    required: false,
  })
  reason?: string;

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
