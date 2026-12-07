import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CustomerDto } from './customer.dto';

export class CustomersDto {
  @ApiProperty({
    description: 'List of customers',
    type: [CustomerDto],
  })
  @Type(() => CustomerDto)
  items: CustomerDto[];

  @ApiProperty({
    description: 'Total number of customers',
    example: 25,
    type: Number,
  })
  count: number;
}
