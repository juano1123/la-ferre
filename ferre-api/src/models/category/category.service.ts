import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { FindDto } from '../../common/dtos/find.dto';
import { Category } from '../../entities/category.entity';
import { I18nTranslations } from '../../generated/i18n.generated';
import { CategoryRepository } from './category.repository';
import { CategoriesDto } from './dtos/categories.dto';
import { CategoryTreeDto } from './dtos/category-tree.dto';
import { CategoryDto } from './dtos/category.dto';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { UpdateCategoryDto } from './dtos/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly i18nService: I18nService<I18nTranslations>,
  ) {}

  public async getAll(search: FindDto): Promise<CategoriesDto> {
    const result = await this.categoryRepository.getAll(
      {
        ...search,
        searchFields: ['name', 'description'],
      },
      [],
      { name: 'ASC' },
    );
    return { count: result.count, items: result.items };
  }

  public async get(id: string): Promise<CategoryDto> {
    return await this.getCategoryEntity(id);
  }

  public async exists(id: string): Promise<boolean> {
    const category = await this.categoryRepository.get(id);
    return !!category;
  }

  public async getTree(): Promise<CategoryTreeDto[]> {
    const categories = await this.categoryRepository.getAllForTree();
    const nodes = new Map<string, CategoryTreeDto>();
    const roots: CategoryTreeDto[] = [];

    categories.forEach((category) => {
      nodes.set(category.id, {
        id: category.id,
        name: category.name,
        description: category.description,
        parentId: category.parentId,
        children: [],
      });
    });

    categories.forEach((category) => {
      const node = nodes.get(category.id);
      const parent = category.parentId
        ? nodes.get(category.parentId)
        : undefined;
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  public async create(body: CreateCategoryDto): Promise<CategoryDto> {
    const name = body.name.trim();
    if (body.parentId) {
      await this.getCategoryEntity(body.parentId);
    }
    await this.validateName(name, body.parentId);
    return await this.categoryRepository.create({ ...body, name });
  }

  public async update(
    id: string,
    body: UpdateCategoryDto,
  ): Promise<CategoryDto> {
    const category = await this.getCategoryEntity(id);
    const name = body.name ? body.name.trim() : category.name;
    const parentId =
      body.parentId !== undefined ? body.parentId : category.parentId;

    if (parentId) {
      await this.validateParent(id, parentId);
    }
    await this.validateName(name, parentId ?? undefined, id);

    return await this.categoryRepository.update(category, { ...body, name });
  }

  public async delete(id: string): Promise<CategoryDto> {
    const category = await this.getCategoryEntity(id);
    const children = await this.categoryRepository.countChildren(id);
    if (children > 0) {
      throw new BadRequestException(
        this.i18nService.translate('index.CATEGORY.HAS_CHILDREN', {
          args: { id },
        }),
      );
    }
    const articles = await this.categoryRepository.countArticles(id);
    if (articles > 0) {
      throw new BadRequestException(
        this.i18nService.translate('index.CATEGORY.HAS_ARTICLES', {
          args: { id },
        }),
      );
    }
    return await this.categoryRepository.softRemove(category);
  }

  private async getCategoryEntity(id: string): Promise<Category> {
    const category = await this.categoryRepository.get(id);
    if (!category) {
      throw new NotFoundException(
        this.i18nService.translate('index.CATEGORY.NOT_FOUND', {
          args: { id },
        }),
      );
    }
    return category;
  }

  private async validateName(
    name: string,
    parentId?: string,
    excludeId?: string,
  ): Promise<void> {
    const existing = await this.categoryRepository.findByNameAndParent(
      name,
      parentId,
      excludeId,
    );
    if (existing) {
      throw new BadRequestException(
        this.i18nService.translate('index.CATEGORY.ALREADY_EXIST'),
      );
    }
  }

  private async validateParent(id: string, parentId: string): Promise<void> {
    if (id === parentId) {
      throw new BadRequestException(
        this.i18nService.translate('index.CATEGORY.CYCLE'),
      );
    }

    let currentId: string = parentId;
    const visited = new Set<string>();
    while (currentId) {
      if (currentId === id || visited.has(currentId)) {
        throw new BadRequestException(
          this.i18nService.translate('index.CATEGORY.CYCLE'),
        );
      }
      visited.add(currentId);
      const current = await this.categoryRepository.get(currentId);
      if (!current) {
        throw new NotFoundException(
          this.i18nService.translate('index.CATEGORY.NOT_FOUND', {
            args: { id: currentId },
          }),
        );
      }
      currentId = current.parentId;
    }
  }
}
