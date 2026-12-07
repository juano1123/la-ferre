import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { CustomerDocumentTypeEnum } from '../customer-document-type.enum';

const trim = ({ value }: { value?: string }) => value?.trim();

const trimOrNull = ({ value }: { value?: string }) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

export class CreateCustomerDto {
  @ApiProperty({
    description: 'Customer name or business name',
    example: 'Juan Pérez',
    type: String,
    maxLength: 300,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(300)
  @Transform(trim)
  name: string;

  @ApiProperty({
    description: 'Document type',
    enum: CustomerDocumentTypeEnum,
    example: CustomerDocumentTypeEnum.Ci,
    required: false,
    default: CustomerDocumentTypeEnum.Ci,
  })
  @IsOptional()
  @IsEnum(CustomerDocumentTypeEnum)
  documentType?: CustomerDocumentTypeEnum;

  @ApiProperty({
    description: 'CI, RUT or other document number',
    example: '4.123.456-7',
    type: String,
    maxLength: 50,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(trimOrNull)
  documentNumber?: string;

  @ApiProperty({
    description: 'Customer email',
    example: 'juan@example.com',
    type: String,
    maxLength: 254,
    required: false,
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  @Transform(trimOrNull)
  email?: string;

  @ApiProperty({
    description: 'Customer phone',
    example: '099 123 456',
    type: String,
    maxLength: 50,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(trimOrNull)
  phone?: string;

  @ApiProperty({
    description: 'Customer address',
    example: 'Av. 18 de Julio 1234',
    type: String,
    maxLength: 500,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Transform(trimOrNull)
  address?: string;

  @ApiProperty({
    description: 'Customer city',
    example: 'Montevideo',
    type: String,
    maxLength: 100,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Transform(trimOrNull)
  city?: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Cliente mayorista',
    type: String,
    maxLength: 1000,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  @Transform(trimOrNull)
  notes?: string;
}
