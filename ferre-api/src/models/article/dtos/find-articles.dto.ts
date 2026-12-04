import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { FindDto } from '../../../common/dtos/find.dto';

export class FindArticlesDto extends FindDto {
  @ApiProperty({
    description: 'Filter articles by category ID',
    example: 'uuid-category-id',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
