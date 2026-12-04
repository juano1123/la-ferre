import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Permission } from '../../common/decorators/permission.decorator';
import { Serialize } from '../../common/decorators/serialize.interceptor';
import { BadRequestDto } from '../../common/dtos/bad-request.dto';
import { FindDto } from '../../common/dtos/find.dto';
import { ForbiddenRequestDto } from '../../common/dtos/forbidden-request.dto';
import { NotFoundRequestDto } from '../../common/dtos/not-found-request.dto';
import { UnauthorizedRequestDto } from '../../common/dtos/unauthorized-request.dto';
import { PermissionManager } from '../../common/guards/permission.guard/permissions';
import { ArticleService } from './article.service';
import { ArticleDto } from './dtos/article.dto';
import { ArticlesDto } from './dtos/articles.dto';
import { CreateArticleDto } from './dtos/create-article.dto';
import { FindArticlesDto } from './dtos/find-articles.dto';
import { StockBalanceDto } from './dtos/stock-balance.dto';
import { UpdateArticleDto } from './dtos/update-article.dto';

@ApiBearerAuth()
@ApiTags('Article')
@Controller('article')
@ApiResponse({ status: 400, type: BadRequestDto })
@ApiResponse({ status: 401, type: UnauthorizedRequestDto })
@ApiResponse({ status: 403, type: ForbiddenRequestDto })
@ApiResponse({ status: 404, type: NotFoundRequestDto })
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Get()
  @Permission(PermissionManager.Article.Get)
  @ApiOperation({
    summary: 'Get all articles',
    description:
      'Retrieve a paginated list of articles with search and category filtering.',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search term to filter articles by name, SKU or description',
    type: String,
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    description: 'Filter articles by category ID',
    type: String,
  })
  @ApiQuery({
    name: 'currentPage',
    required: false,
    description: 'Page number for pagination (0-based)',
    type: Number,
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    description: 'Number of items per page',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    type: ArticlesDto,
    description: 'Articles retrieved successfully',
  })
  @Serialize(ArticlesDto)
  public async search(
    @Query() queryParams: FindArticlesDto,
  ): Promise<ArticlesDto> {
    return await this.articleService.getAll(queryParams);
  }

  @Get('low-stock')
  @Permission(PermissionManager.Article.Get)
  @ApiOperation({
    summary: 'Get low stock articles',
    description:
      'Retrieve articles whose current stock is at or below the minimum stock.',
  })
  @ApiQuery({
    name: 'currentPage',
    required: false,
    description: 'Page number for pagination (0-based)',
    type: Number,
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    description: 'Number of items per page',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    type: ArticlesDto,
    description: 'Low stock articles retrieved successfully',
  })
  @Serialize(ArticlesDto)
  public async getLowStock(
    @Query() queryParams: FindDto,
  ): Promise<ArticlesDto> {
    return await this.articleService.getLowStock(queryParams);
  }

  @Get('stock-balance')
  @Permission(PermissionManager.Article.Get)
  @ApiOperation({
    summary: 'Get stock balance',
    description: 'Retrieve total stock units and value, grouped by category.',
  })
  @ApiResponse({
    status: 200,
    type: StockBalanceDto,
    description: 'Stock balance retrieved successfully',
  })
  @Serialize(StockBalanceDto)
  public async getStockBalance(): Promise<StockBalanceDto> {
    return await this.articleService.getStockBalance();
  }

  @Get(':id')
  @Permission(PermissionManager.Article.Get)
  @ApiOperation({
    summary: 'Get article by ID',
    description:
      'Retrieve detailed information of a specific article, including its category.',
  })
  @ApiParam({
    name: 'id',
    description: 'Article unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: ArticleDto,
    description: 'Article retrieved successfully',
  })
  @Serialize(ArticleDto)
  public async get(@Param('id') id: string): Promise<ArticleDto> {
    return await this.articleService.get(id);
  }

  @Post()
  @Permission(PermissionManager.Article.Create)
  @ApiOperation({
    summary: 'Create article',
    description: 'Create a new article in the catalog.',
  })
  @ApiBody({
    type: CreateArticleDto,
    description: 'Article data',
  })
  @ApiResponse({
    status: 201,
    type: ArticleDto,
    description: 'Article created successfully',
  })
  @Serialize(ArticleDto)
  public async create(@Body() body: CreateArticleDto): Promise<ArticleDto> {
    return await this.articleService.create(body);
  }

  @Patch(':id')
  @Permission(PermissionManager.Article.Update)
  @ApiOperation({
    summary: 'Update article',
    description:
      'Update an existing article. Current stock cannot be changed here; use stock movements.',
  })
  @ApiParam({
    name: 'id',
    description: 'Article unique identifier',
    type: String,
  })
  @ApiBody({
    type: UpdateArticleDto,
    description: 'Article data to update',
  })
  @ApiResponse({
    status: 200,
    type: ArticleDto,
    description: 'Article updated successfully',
  })
  @Serialize(ArticleDto)
  public async update(
    @Param('id') id: string,
    @Body() body: UpdateArticleDto,
  ): Promise<ArticleDto> {
    return await this.articleService.update(id, body);
  }

  @Delete(':id')
  @Permission(PermissionManager.Article.Delete)
  @ApiOperation({
    summary: 'Delete article',
    description: 'Soft delete an article. Its stock history is preserved.',
  })
  @ApiParam({
    name: 'id',
    description: 'Article unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: ArticleDto,
    description: 'Article deleted successfully',
  })
  @Serialize(ArticleDto)
  public async delete(@Param('id') id: string): Promise<ArticleDto> {
    return await this.articleService.delete(id);
  }
}
