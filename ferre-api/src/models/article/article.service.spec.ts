import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { I18nService } from 'nestjs-i18n';
import { Article } from '../../entities/article.entity';
import { CategoryService } from '../category/category.service';
import { UnitOfMeasureEnum } from './unit-of-measure.enum';
import { ArticleRepository } from './article.repository';
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dtos/create-article.dto';

const buildArticle = (overrides: Partial<Article> = {}): Article => ({
  id: 'article-id',
  sku: 'HAM-001',
  name: 'Martillo',
  description: 'Martillo de acero',
  unitOfMeasure: UnitOfMeasureEnum.Unit,
  costPrice: 1500.5,
  salePrice: 2200,
  minStock: 5,
  currentStock: 10,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('ArticleService', () => {
  let articleService: ArticleService;
  let articleRepository: ArticleRepository;
  let categoryService: CategoryService;

  const mockArticleRepository: Partial<ArticleRepository> = {
    getAll: jest.fn(),
    get: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    softRemove: jest.fn(),
    validateSku: jest.fn(),
    getLowStock: jest.fn(),
    getStockBalance: jest.fn(),
  };

  const mockCategoryService: Partial<CategoryService> = {
    exists: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ArticleService,
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn((key: string) => key),
          },
        },
        {
          provide: ArticleRepository,
          useValue: mockArticleRepository,
        },
        {
          provide: CategoryService,
          useValue: mockCategoryService,
        },
      ],
    }).compile();

    articleService = module.get(ArticleService);
    articleRepository = module.get(ArticleRepository);
    categoryService = module.get(CategoryService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should search using the server-defined fields and category filter', async () => {
      const article = buildArticle();
      jest
        .spyOn(articleRepository, 'getAll')
        .mockResolvedValue({ items: [article], count: 1 });

      const response = await articleService.getAll({
        search: 'mart',
        categoryId: 'category-id',
      });

      expect(response).toEqual({ items: [article], count: 1 });
      expect(articleRepository.getAll).toHaveBeenCalledWith(
        {
          search: 'mart',
          categoryId: 'category-id',
          searchFields: ['name', 'sku', 'description'],
          conditions: { categoryId: 'category-id' },
        },
        ['category'],
        { name: 'ASC' },
      );
    });
  });

  describe('create', () => {
    const input: CreateArticleDto = {
      sku: ' ham-001 ',
      name: 'Martillo',
      unitOfMeasure: UnitOfMeasureEnum.Unit,
      costPrice: 1500.5,
      salePrice: 2200,
    };

    it('should create an article with a normalized SKU', async () => {
      const created = buildArticle();
      jest.spyOn(articleRepository, 'validateSku').mockResolvedValue(true);
      jest.spyOn(articleRepository, 'create').mockResolvedValue(created);

      const response = await articleService.create(input);

      expect(response).toBe(created);
      expect(articleRepository.create).toHaveBeenCalledWith({
        ...input,
        sku: 'HAM-001',
      });
    });

    it('should return BadRequestException if the SKU already exists', async () => {
      jest.spyOn(articleRepository, 'validateSku').mockResolvedValue(false);

      await expect(articleService.create(input)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should return BadRequestException if the category does not exist', async () => {
      jest.spyOn(articleRepository, 'validateSku').mockResolvedValue(true);
      jest.spyOn(categoryService, 'exists').mockResolvedValue(false);

      await expect(
        articleService.create({ ...input, categoryId: 'missing-category' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    it('should update an article', async () => {
      const article = buildArticle();
      const updated = buildArticle({ name: 'Martillo nuevo' });
      jest.spyOn(articleRepository, 'get').mockResolvedValue(article);
      jest.spyOn(articleRepository, 'validateSku').mockResolvedValue(true);
      jest.spyOn(articleRepository, 'update').mockResolvedValue(updated);

      const response = await articleService.update(article.id, {
        name: 'Martillo nuevo',
      });

      expect(response).toBe(updated);
      expect(articleRepository.update).toHaveBeenCalledWith(article, {
        name: 'Martillo nuevo',
        sku: article.sku,
      });
    });

    it('should return NotFoundException if the article does not exist', async () => {
      jest.spyOn(articleRepository, 'get').mockResolvedValue(null);

      await expect(
        articleService.update('missing-id', { name: 'Martillo' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return BadRequestException if the SKU already exists', async () => {
      const article = buildArticle();
      jest.spyOn(articleRepository, 'get').mockResolvedValue(article);
      jest.spyOn(articleRepository, 'validateSku').mockResolvedValue(false);

      await expect(
        articleService.update(article.id, { sku: 'HAM-002' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should return BadRequestException if the category does not exist', async () => {
      const article = buildArticle();
      jest.spyOn(articleRepository, 'get').mockResolvedValue(article);
      jest.spyOn(articleRepository, 'validateSku').mockResolvedValue(true);
      jest.spyOn(categoryService, 'exists').mockResolvedValue(false);

      await expect(
        articleService.update(article.id, { categoryId: 'missing-category' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('delete', () => {
    it('should soft delete an article', async () => {
      const article = buildArticle();
      const deleted = buildArticle({ deletedAt: new Date() });
      jest.spyOn(articleRepository, 'get').mockResolvedValue(article);
      jest.spyOn(articleRepository, 'softRemove').mockResolvedValue(deleted);

      const response = await articleService.delete(article.id);

      expect(response).toBe(deleted);
      expect(articleRepository.softRemove).toHaveBeenCalledWith(article);
    });

    it('should return NotFoundException if the article does not exist', async () => {
      jest.spyOn(articleRepository, 'get').mockResolvedValue(null);

      await expect(articleService.delete('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('get', () => {
    it('should return an article with its category', async () => {
      const article = buildArticle();
      jest.spyOn(articleRepository, 'get').mockResolvedValue(article);

      const response = await articleService.get(article.id);

      expect(response).toBe(article);
      expect(articleRepository.get).toHaveBeenCalledWith(article.id, [
        'category',
      ]);
    });

    it('should return NotFoundException if the article does not exist', async () => {
      jest.spyOn(articleRepository, 'get').mockResolvedValue(null);

      await expect(articleService.get('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getLowStock', () => {
    it('should return articles at or below the minimum stock', async () => {
      const article = buildArticle({ currentStock: 5, minStock: 5 });
      jest
        .spyOn(articleRepository, 'getLowStock')
        .mockResolvedValue({ items: [article], count: 1 });

      const response = await articleService.getLowStock({});

      expect(response).toEqual({ items: [article], count: 1 });
      expect(articleRepository.getLowStock).toHaveBeenCalledWith({});
    });
  });

  describe('getStockBalance', () => {
    it('should return totals and category breakdown', async () => {
      jest.spyOn(articleRepository, 'getStockBalance').mockResolvedValue([
        {
          categoryId: 'category-id',
          categoryName: 'Herramientas',
          totalArticles: '2',
          totalUnits: '10.5',
          totalValue: '15000.256',
        },
        {
          categoryId: null,
          categoryName: null,
          totalArticles: '1',
          totalUnits: '2',
          totalValue: '3000',
        },
      ]);

      const response = await articleService.getStockBalance();

      expect(response.totalArticles).toBe(3);
      expect(response.totalUnits).toBe(12.5);
      expect(response.totalValue).toBe(18000.26);
      expect(response.byCategory).toEqual([
        {
          categoryId: 'category-id',
          categoryName: 'Herramientas',
          totalArticles: 2,
          totalUnits: 10.5,
          totalValue: 15000.26,
        },
        {
          categoryId: undefined,
          categoryName: undefined,
          totalArticles: 1,
          totalUnits: 2,
          totalValue: 3000,
        },
      ]);
    });
  });
});
