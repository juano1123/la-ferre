import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { I18nService } from 'nestjs-i18n';
import { Category } from '../../entities/category.entity';
import { CategoryRepository } from './category.repository';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dtos/create-category.dto';

const buildCategory = (overrides: Partial<Category> = {}): Category => ({
  id: 'category-id',
  name: 'Herramientas',
  description: 'Herramientas manuales y eléctricas',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('CategoryService', () => {
  let categoryService: CategoryService;
  let categoryRepository: CategoryRepository;

  const mockCategoryRepository: Partial<CategoryRepository> = {
    getAll: jest.fn(),
    get: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    softRemove: jest.fn(),
    getAllForTree: jest.fn(),
    findByNameAndParent: jest.fn(),
    countChildren: jest.fn(),
    countArticles: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        CategoryService,
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn((key: string) => key),
          },
        },
        {
          provide: CategoryRepository,
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    categoryService = module.get(CategoryService);
    categoryRepository = module.get(CategoryRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const input: CreateCategoryDto = {
      name: '  Herramientas  ',
      description: 'Herramientas manuales',
    };

    it('should create a category with a trimmed name', async () => {
      const created = buildCategory({ name: 'Herramientas' });
      jest
        .spyOn(categoryRepository, 'findByNameAndParent')
        .mockResolvedValue(null);
      jest.spyOn(categoryRepository, 'create').mockResolvedValue(created);

      const response = await categoryService.create(input);

      expect(response).toBe(created);
      expect(categoryRepository.create).toHaveBeenCalledWith({
        ...input,
        name: 'Herramientas',
      });
    });

    it('should return NotFoundException if the parent does not exist', async () => {
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(null);

      await expect(
        categoryService.create({ ...input, parentId: 'missing-parent' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return BadRequestException if the category already exists', async () => {
      jest
        .spyOn(categoryRepository, 'findByNameAndParent')
        .mockResolvedValue(buildCategory());

      await expect(categoryService.create(input)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('update', () => {
    it('should update a category', async () => {
      const category = buildCategory();
      const updated = buildCategory({ name: 'Herramientas nuevas' });
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(category);
      jest
        .spyOn(categoryRepository, 'findByNameAndParent')
        .mockResolvedValue(null);
      jest.spyOn(categoryRepository, 'update').mockResolvedValue(updated);

      const response = await categoryService.update(category.id, {
        name: 'Herramientas nuevas',
      });

      expect(response).toBe(updated);
      expect(categoryRepository.update).toHaveBeenCalledWith(category, {
        name: 'Herramientas nuevas',
      });
    });

    it('should return BadRequestException when setting itself as parent', async () => {
      const category = buildCategory();
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(category);

      await expect(
        categoryService.update(category.id, { parentId: category.id }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should return BadRequestException when the parent creates a cycle', async () => {
      const category = buildCategory({ id: 'category-id' });
      const child = buildCategory({
        id: 'child-id',
        parentId: category.id,
      });
      jest.spyOn(categoryRepository, 'get').mockImplementation(async (id) => {
        if (id === category.id) return category;
        if (id === child.id) return child;
        return null;
      });

      await expect(
        categoryService.update(category.id, { parentId: child.id }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should return NotFoundException if the parent does not exist', async () => {
      const category = buildCategory();
      jest.spyOn(categoryRepository, 'get').mockImplementation(async (id) => {
        if (id === category.id) return category;
        return null;
      });

      await expect(
        categoryService.update(category.id, { parentId: 'missing-parent' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return BadRequestException if the new name already exists', async () => {
      const category = buildCategory();
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(category);
      jest
        .spyOn(categoryRepository, 'findByNameAndParent')
        .mockResolvedValue(buildCategory({ id: 'other-id' }));

      await expect(
        categoryService.update(category.id, { name: 'Herramientas' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('delete', () => {
    it('should soft delete a category', async () => {
      const category = buildCategory();
      const deleted = buildCategory({ deletedAt: new Date() });
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(category);
      jest.spyOn(categoryRepository, 'countChildren').mockResolvedValue(0);
      jest.spyOn(categoryRepository, 'countArticles').mockResolvedValue(0);
      jest.spyOn(categoryRepository, 'softRemove').mockResolvedValue(deleted);

      const response = await categoryService.delete(category.id);

      expect(response).toBe(deleted);
      expect(categoryRepository.softRemove).toHaveBeenCalledWith(category);
    });

    it('should return BadRequestException if the category has children', async () => {
      const category = buildCategory();
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(category);
      jest.spyOn(categoryRepository, 'countChildren').mockResolvedValue(1);

      await expect(categoryService.delete(category.id)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should return BadRequestException if the category has articles', async () => {
      const category = buildCategory();
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(category);
      jest.spyOn(categoryRepository, 'countChildren').mockResolvedValue(0);
      jest.spyOn(categoryRepository, 'countArticles').mockResolvedValue(1);

      await expect(categoryService.delete(category.id)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('get', () => {
    it('should return a category', async () => {
      const category = buildCategory();
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(category);

      const response = await categoryService.get(category.id);

      expect(response).toBe(category);
    });

    it('should return NotFoundException if the category does not exist', async () => {
      jest.spyOn(categoryRepository, 'get').mockResolvedValue(null);

      await expect(categoryService.get('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getTree', () => {
    it('should build a tree with roots and children', async () => {
      const root = buildCategory({ id: 'root', name: 'Herramientas' });
      const child = buildCategory({
        id: 'child',
        name: 'Manuales',
        parentId: root.id,
      });
      const orphan = buildCategory({
        id: 'orphan',
        name: 'Huérfana',
        parentId: 'missing',
      });
      jest
        .spyOn(categoryRepository, 'getAllForTree')
        .mockResolvedValue([root, child, orphan]);

      const response = await categoryService.getTree();

      expect(response).toHaveLength(2);
      expect(response[0].id).toBe(root.id);
      expect(response[0].children).toHaveLength(1);
      expect(response[0].children[0].id).toBe(child.id);
      expect(response[1].id).toBe(orphan.id);
    });
  });
});
