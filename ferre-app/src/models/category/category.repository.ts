import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, IsNull, Not, Repository } from 'typeorm';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { Article } from '../../entities/article.entity';
import { Category } from '../../entities/category.entity';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { UpdateCategoryDto } from './dtos/update-category.dto';

export type CategoryRelations = ('parent' | 'children')[];

@Injectable()
export class CategoryRepository extends PostgresGenericRepository<
  Category,
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryRelations
> {
  constructor(
    @InjectRepository(Category)
    private readonly model: Repository<Category>,
  ) {
    super(model);
  }

  public getAllForTree(): Promise<Category[]> {
    return this.model.find({ order: { name: 'ASC' } });
  }

  public findByNameAndParent(
    name: string,
    parentId?: string,
    excludeId?: string,
  ): Promise<Category> {
    const where: FindOptionsWhere<Category> = {
      name: ILike(name),
      parentId: parentId ? parentId : IsNull(),
    };
    if (excludeId) {
      where.id = Not(excludeId);
    }
    return this.model.findOne({ where });
  }

  public countChildren(id: string): Promise<number> {
    return this.model.count({ where: { parentId: id } });
  }

  public countArticles(id: string): Promise<number> {
    return this.model.manager.count(Article, { where: { categoryId: id } });
  }
}
