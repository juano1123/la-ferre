import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArticleDto } from './article.dto';

export class ArticlesDto {
  @ApiProperty({
    description: 'List of articles',
    type: [ArticleDto],
  })
  @Type(() => ArticleDto)
  items: ArticleDto[];

  @ApiProperty({
    description: 'Total number of articles',
    example: 100,
    type: Number,
  })
  count: number;
}
