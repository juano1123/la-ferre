import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { CustomerDocumentTypeEnum } from '../customer-document-type.enum';

export class CustomerDto {
  @ApiProperty({
    description: 'Customer unique identifier',
    example: 'uuid-customer-id',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'Customer name or business name',
    example: 'Juan Pérez',
    type: String,
  })
  name: string;

  @ApiProperty({
    description: 'Document type',
    enum: CustomerDocumentTypeEnum,
    example: CustomerDocumentTypeEnum.Ci,
  })
  documentType: CustomerDocumentTypeEnum;

  @ApiProperty({
    description: 'CI, RUT or other document number',
    example: '4.123.456-7',
    type: String,
    required: false,
  })
  documentNumber?: string;

  @ApiProperty({
    description: 'Customer email',
    example: 'juan@example.com',
    type: String,
    required: false,
  })
  email?: string;

  @ApiProperty({
    description: 'Customer phone',
    example: '099 123 456',
    type: String,
    required: false,
  })
  phone?: string;

  @ApiProperty({
    description: 'Customer address',
    example: 'Av. 18 de Julio 1234',
    type: String,
    required: false,
  })
  address?: string;

  @ApiProperty({
    description: 'Customer city',
    example: 'Montevideo',
    type: String,
    required: false,
  })
  city?: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Cliente mayorista',
    type: String,
    required: false,
  })
  notes?: string;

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
