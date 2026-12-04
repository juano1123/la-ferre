import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerConfig } from 'src/config/logger/LoggerConfig';
import { Article } from '../../entities/article.entity';
import { CategoryModule } from '../category/category.module';
import { ArticleController } from './article.controller';
import { ArticleRepository } from './article.repository';
import { ArticleService } from './article.service';

@Module({
  imports: [TypeOrmModule.forFeature([Article]), LoggerConfig, CategoryModule],
  providers: [ArticleService, ArticleRepository],
  controllers: [ArticleController],
  exports: [ArticleService],
})
export class ArticleModule {}
