import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { FindDto } from '../../common/dtos/find.dto';
import { Article } from '../../entities/article.entity';
import { I18nTranslations } from '../../generated/i18n.generated';
import { CategoryService } from '../category/category.service';
import { ArticleRepository } from './article.repository';
import { ArticleDto } from './dtos/article.dto';
import { ArticlesDto } from './dtos/articles.dto';
import { CreateArticleDto } from './dtos/create-article.dto';
import { FindArticlesDto } from './dtos/find-articles.dto';
import {
  StockBalanceByCategoryDto,
  StockBalanceDto,
} from './dtos/stock-balance.dto';
import { UpdateArticleDto } from './dtos/update-article.dto';

const PRICE_DECIMALS = 2;
const STOCK_DECIMALS = 3;

@Injectable()
export class ArticleService {
  constructor(
    private readonly articleRepository: ArticleRepository,
    private readonly i18nService: I18nService<I18nTranslations>,
    private readonly categoryService: CategoryService,
  ) {}

  public async getAll(search: FindArticlesDto): Promise<ArticlesDto> {
    const conditions = search.categoryId
      ? { categoryId: search.categoryId }
      : undefined;
    const result = await this.articleRepository.getAll(
      {
        ...search,
        searchFields: ['name', 'sku', 'description'],
        conditions,
      },
      ['category'],
      { name: 'ASC' },
    );
    return { count: result.count, items: result.items };
  }

  public async get(id: string): Promise<ArticleDto> {
    return await this.getArticleEntity(id);
  }

  public async create(body: CreateArticleDto): Promise<ArticleDto> {
    const sku = this.normalizeSku(body.sku);
    await this.validateSku(sku);
    if (body.categoryId) {
      await this.validateCategory(body.categoryId);
    }
    return await this.articleRepository.create({ ...body, sku });
  }

  public async update(id: string, body: UpdateArticleDto): Promise<ArticleDto> {
    const article = await this.getArticleEntity(id);
    const sku = body.sku ? this.normalizeSku(body.sku) : article.sku;

    await this.validateSku(sku, id);
    if (body.categoryId) {
      await this.validateCategory(body.categoryId);
    }

    return await this.articleRepository.update(article, { ...body, sku });
  }

  public async delete(id: string): Promise<ArticleDto> {
    const article = await this.getArticleEntity(id);
    return await this.articleRepository.softRemove(article);
  }

  public async getLowStock(search: FindDto): Promise<ArticlesDto> {
    const result = await this.articleRepository.getLowStock(search);
    return { count: result.count, items: result.items };
  }

  public async getStockBalance(): Promise<StockBalanceDto> {
    const rows = await this.articleRepository.getStockBalance();
    const byCategory: StockBalanceByCategoryDto[] = rows.map((row) => ({
      categoryId: row.categoryId ?? undefined,
      categoryName: row.categoryName ?? undefined,
      totalArticles: Number(row.totalArticles),
      totalUnits: this.round(Number(row.totalUnits), STOCK_DECIMALS),
      totalValue: this.round(Number(row.totalValue), PRICE_DECIMALS),
    }));

    return {
      totalArticles: rows.reduce(
        (total, row) => total + Number(row.totalArticles),
        0,
      ),
      totalUnits: this.round(
        rows.reduce((total, row) => total + Number(row.totalUnits), 0),
        STOCK_DECIMALS,
      ),
      totalValue: this.round(
        rows.reduce((total, row) => total + Number(row.totalValue), 0),
        PRICE_DECIMALS,
      ),
      byCategory,
    };
  }

  private async getArticleEntity(id: string): Promise<Article> {
    const article = await this.articleRepository.get(id, ['category']);
    if (!article) {
      throw new NotFoundException(
        this.i18nService.translate('index.ARTICLE.NOT_FOUND', {
          args: { id },
        }),
      );
    }
    return article;
  }

  private async validateSku(sku: string, articleId?: string): Promise<void> {
    const isValid = await this.articleRepository.validateSku(sku, articleId);
    if (!isValid) {
      throw new BadRequestException(
        this.i18nService.translate('index.ARTICLE.UNIQUE_SKU'),
      );
    }
  }

  private async validateCategory(categoryId: string): Promise<void> {
    const exists = await this.categoryService.exists(categoryId);
    if (!exists) {
      throw new BadRequestException(
        this.i18nService.translate('index.ARTICLE.INVALID_CATEGORY'),
      );
    }
  }

  private normalizeSku(sku: string): string {
    return sku.trim().toUpperCase();
  }

  private round(value: number, decimals: number): number {
    return Number(value.toFixed(decimals));
  }
}
