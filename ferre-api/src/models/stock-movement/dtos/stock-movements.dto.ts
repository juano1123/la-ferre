import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { StockMovementDto } from './stock-movement.dto';

export class StockMovementsDto {
  @ApiProperty({
    description: 'List of stock movements',
    type: [StockMovementDto],
  })
  @Type(() => StockMovementDto)
  items: StockMovementDto[];

  @ApiProperty({
    description: 'Total number of stock movements',
    example: 50,
    type: Number,
  })
  count: number;
}
