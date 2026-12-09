import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CustomerDto } from './customer.dto';

export class CustomerExitStatsDto {
  @ApiProperty({
    description: 'Number of stock exits associated with the customer',
    example: 12,
    type: Number,
  })
  totalExits: number;

  @ApiProperty({
    description: 'Sum of the quantities dispatched in stock exits',
    example: 45.5,
    type: Number,
  })
  totalUnits: number;

  @ApiProperty({
    description: 'Number of different articles dispatched to the customer',
    example: 7,
    type: Number,
  })
  distinctArticles: number;

  @ApiProperty({
    description: 'Date of the most recent stock exit',
    type: Date,
    required: false,
    nullable: true,
  })
  lastExitAt?: Date | null;
}

export class CustomerDetailDto extends CustomerDto {
  @ApiProperty({
    description: 'Aggregated statistics of the customer stock exits',
    type: () => CustomerExitStatsDto,
  })
  @Type(() => CustomerExitStatsDto)
  stats: CustomerExitStatsDto;
}
