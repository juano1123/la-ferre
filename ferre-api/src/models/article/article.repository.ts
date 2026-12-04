import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { Elements } from '../../common/dtos/elements.output';
import { FindDto } from '../../common/dtos/find.dto';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { Article } from '../../entities/article.entity';
import { CreateArticleDto } from './dtos/create-article.dto';
import { UpdateArticleDto } from './dtos/update-article.dto';

export type ArticleRelations = 'category'[];

export interface StockBalanceRow {
  categoryId: string;
  categoryName: string;
  totalArticles: string;
  totalUnits: string;
  totalValue: string;
}

@Injectable()
export class ArticleRepository extends PostgresGenericRepository<
  Article,
  CreateArticleDto,
  UpdateArticleDto,
  ArticleRelations
> {
  constructor(
    @InjectRepository(Article)
    private readonly model: Repository<Article>,
  ) {
    super(model);
  }

  public async validateSku(sku: string, articleId?: string): Promise<boolean> {
    let where: FindOptionsWhere<Article> = { sku };
    if (articleId) {
      where = { ...where, id: Not(articleId) };
    }
    const article = await this.model.findOne({ where });
    return !article;
  }

  public async getLowStock(search: FindDto): Promise<Elements<Article>> {
    const currentPage = Number(search.currentPage);
    const pageSize = Number(search.pageSize);
    const query = this.model
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .where('article.currentStock <= article.minStock')
      .orderBy('article.name', 'ASC');

    if (pageSize > 0 && search.currentPage !== undefined) {
      query.skip(currentPage * pageSize).take(pageSize);
    }

    const [items, count] = await query.getManyAndCount();
    return { items, count };
  }

  public getStockBalance(): Promise<StockBalanceRow[]> {
    return this.model
      .createQueryBuilder('article')
      .leftJoin('article.category', 'category')
      .select('category.id', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('COUNT(article.id)', 'totalArticles')
      .addSelect('COALESCE(SUM(article.currentStock), 0)', 'totalUnits')
      .addSelect(
        'COALESCE(SUM(article.currentStock * article.costPrice), 0)',
        'totalValue',
      )
      .where('article.deletedAt IS NULL')
      .groupBy('category.id')
      .addGroupBy('category.name')
      .orderBy('category.name', 'ASC')
      .getRawMany<StockBalanceRow>();
  }
}
