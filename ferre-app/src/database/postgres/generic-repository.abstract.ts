import { BadRequestException } from '@nestjs/common';
import {
  DeepPartial,
  FindOperator,
  FindOptionsOrder,
  FindOptionsRelations,
  FindOptionsWhere,
  ILike,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { IGenericRepository } from '../../common/abstracts/generic-repository.abstract';
import { Elements } from '../../common/dtos/elements.output';
import { FindDto } from '../../common/dtos/find.dto';
import { PaginationDto } from '../../common/dtos/pagination.dto';

export abstract class PostgresGenericRepository<
  T,
  TCreateDto,
  TUpdateDto,
  IRelations,
> implements IGenericRepository<T, TCreateDto, TUpdateDto, IRelations> {
  constructor(protected readonly repository: Repository<T>) {}

  /**
   * A method to get the entity by id.
   *
   * Parameters:
   * @id The id of the entity.
   * @relations The relations of the entity that you want to include when retrieving the entity. It will have to be the same as the entities attributes that require a join to be able to retrieve the information.
   */
  public async get(
    id: string,
    relations: IRelations = [] as IRelations,
  ): Promise<T> {
    if (id === undefined) throw new BadRequestException(`id is required`);
    const parameter: FindOptionsWhere<T> = this.parseAndParameters(['id'], id);
    const parseRelations: FindOptionsRelations<T> =
      this.parseRelations(relations);
    return await this.repository.findOne({
      relations: parseRelations,
      where: parameter,
    });
  }

  /**
   * A method to get the entity by a specified attribute.
   *
   * Parameters:
   * @columnName The attribute that you want to use to get the entity.
   * @value The value of the attribute that you want for the entity to match. It's case sensitive.
   * @relations The relations of the entity that you want to include when retrieving the entity. It will have to be the same as the entities attributes that require a join to be able to retrieve the information.
   */
  public getBy(
    columnName: string,
    value: string,
    relations: IRelations = [] as IRelations,
  ): Promise<T> {
    if (columnName === undefined)
      throw new BadRequestException(`columnName is required`);
    if (value === undefined) throw new BadRequestException(`value is required`);
    const parameter: FindOptionsWhere<T> = this.parseAndParameters(
      [columnName],
      value,
    );
    const parseRelations: FindOptionsRelations<T> =
      this.parseRelations(relations);
    return this.repository.findOne({
      relations: parseRelations,
      where: parameter,
    });
  }

  /**
   * A method to get a list of entities with a pagination a search option and conditions.
   *
   * Parameters:
   * @currentPage The current page of the pagination.
   * @pageSize The size of each page
   * @search The value that you want to search and filter by. It's not case sensitive
   * @searchFields The attributes of the entity that you want for the search to filter by.
   * @conditions The conditions you want to filter by. It works like a dictionary where you add the attribute as a key and the value you want as a value. It's case sensitive.
   * @relations The relations of the entity that you want to include when retrieving the entity. It will have to be the same as the entities attributes that require a join to be able to retrieve the information.
   */
  public async getAll(
    { currentPage, pageSize, search, searchFields, conditions }: FindDto,
    relations: IRelations = [] as IRelations,
    orderBy: FindOptionsOrder<T> = undefined,
  ): Promise<Elements<T>> {
    const paginationQuery = this.parsePagination({ pageSize, currentPage });
    const parseRelations = this.parseRelations(relations);
    const parameters: FindOptionsWhere<T>[] = this.parseOrParameters(
      searchFields,
      ILike(`%${search}%`),
    );
    this.parseConditions(conditions, parameters);
    const [items, count] = await this.repository.findAndCount({
      relations: parseRelations,
      where: parameters,
      order: orderBy,
      ...paginationQuery,
    });
    return { items, count };
  }

  /**
   * A method to create a new entity.
   *
   * Parameters:
   * @item The entity DTO that you want to create.
   */
  public async create(item: TCreateDto): Promise<T> {
    const entityToAdd = this.repository.create({ ...item } as DeepPartial<T>);
    return await this.repository.save(entityToAdd);
  }

  /**
   * A method to update an entity.
   *
   * Parameters:
   * @element The current entity.
   * @item The newest entity with the updated fields.
   */
  public async update(element: T, item: TUpdateDto): Promise<T> {
    Object.assign(element, item);
    return await this.repository.save(element);
  }

  /**
   * A method to fully delete an entity.
   *
   * Parameters:
   * @id The id of the entity.
   */
  public async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  /**
   * A method to delete an entity. It will still be kept on the database.
   *
   * Parameters:
   * @id The id of the entity.
   */
  public async softDelete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  public async remove(element: T): Promise<T> {
    return await this.repository.remove(element);
  }

  public async softRemove(element: T): Promise<T> {
    return await this.repository.softRemove(element);
  }

  protected parseRelations(relations: IRelations): FindOptionsRelations<T> {
    const parseRelations: FindOptionsRelations<T> = {};
    Object.values(relations).forEach((relation) => {
      const relationParts: string[] = relation.split('.');
      if (relationParts.length > 1) {
        const tmp = relationParts
          .slice(1)
          .reduceRight((previousValue: any, relationPart) => {
            return { [relationPart]: previousValue };
          }, true);
        parseRelations[relationParts.at(0)] = {
          ...parseRelations[relationParts.at(0)],
          ...tmp,
        };
      } else {
        parseRelations[relation] = true;
      }
    });
    return parseRelations;
  }

  protected parseRelationsQueryBuilder(
    query: SelectQueryBuilder<T>,
    relations: IRelations,
    prefix: string,
  ): SelectQueryBuilder<T> {
    Object.values(relations).forEach((relation: string) => {
      const relationParts: string[] = relation.split('.');
      let localPrefix = prefix;
      if (relationParts.length > 1) {
        localPrefix = relationParts.at(-2);
        relation = relationParts.at(-1);
      }
      query = query.leftJoinAndSelect(
        `${localPrefix}.${relation}`,
        `${relation}`,
      );
    });
    return query;
  }

  private parsePagination({ pageSize, currentPage }: PaginationDto): {
    skip?: number;
    take?: number;
  } {
    let paginationQuery = {};
    if (pageSize > 0 && currentPage != undefined) {
      paginationQuery = {
        skip: currentPage * pageSize,
        take: pageSize,
      };
    }
    return paginationQuery;
  }

  private parseAndParameters(
    fields: string[],
    value: FindOperator<string> | string,
  ): FindOptionsWhere<T> {
    const parameter: FindOptionsWhere<T> = {};
    if (fields && fields.length > 0) {
      fields.forEach((searchField) => {
        parameter[searchField] = value;
      });
    }
    return parameter;
  }

  private parseOrParameters(
    fields: string[],
    value: FindOperator<string> | string,
  ): FindOptionsWhere<T>[] {
    const parameters: FindOptionsWhere<T>[] = [];
    if (fields && fields.length > 0) {
      fields.forEach((searchField) => {
        const parameter: FindOptionsWhere<T> = {};
        parameter[searchField] = value;
        parameters.push(parameter);
      });
    }
    return parameters;
  }

  private parseConditions(
    conditions: Record<string, string | number | boolean>,
    parameters: FindOptionsWhere<T>[],
  ): void {
    if (conditions && Object.keys(conditions).length > 0) {
      Object.entries(conditions).forEach(([key, value]) => {
        parameters.forEach((parameter) => {
          parameter[key] = value;
        });
      });
    }
  }
}
