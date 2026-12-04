import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Elements } from '../../common/dtos/elements.output';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { Article } from '../../entities/article.entity';
import { StockMovement } from '../../entities/stock-movement.entity';
import { CreateStockMovementDto } from './dtos/create-stock-movement.dto';
import { FindStockMovementsDto } from './dtos/find-stock-movements.dto';

export type StockMovementRelations = 'article'[];

const STOCK_FACTOR = 1000;

export class InsufficientStockError extends Error {}

@Injectable()
export class StockMovementRepository extends PostgresGenericRepository<
  StockMovement,
  CreateStockMovementDto,
  CreateStockMovementDto,
  StockMovementRelations
> {
  constructor(
    @InjectRepository(StockMovement)
    private readonly model: Repository<StockMovement>,
  ) {
    super(model);
  }

  public async createWithStockUpdate(
    dto: CreateStockMovementDto,
    delta: number,
  ): Promise<StockMovement> {
    return await this.model.manager.transaction(async (manager) => {
      const article = await manager.findOne(Article, {
        where: { id: dto.articleId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!article) {
        return null;
      }

      const previousMilli = Math.round(
        Number(article.currentStock) * STOCK_FACTOR,
      );
      const deltaMilli = Math.round(delta * STOCK_FACTOR);
      const resultingMilli = previousMilli + deltaMilli;

      if (resultingMilli < 0) {
        throw new InsufficientStockError();
      }

      article.currentStock = resultingMilli / STOCK_FACTOR;
      await manager.save(article);

      const movement = manager.create(StockMovement, {
        articleId: article.id,
        type: dto.type,
        quantity: deltaMilli / STOCK_FACTOR,
        previousStock: previousMilli / STOCK_FACTOR,
        resultingStock: resultingMilli / STOCK_FACTOR,
        reason: dto.reason,
      });

      const savedMovement = await manager.save(movement);
      savedMovement.article = article;
      return savedMovement;
    });
  }

  public async getAllMovements(
    search: FindStockMovementsDto,
  ): Promise<Elements<StockMovement>> {
    const currentPage = Number(search.currentPage);
    const pageSize = Number(search.pageSize);
    const query = this.model
      .createQueryBuilder('stockMovement')
      .leftJoinAndSelect('stockMovement.article', 'article')
      .orderBy('stockMovement.createdAt', 'DESC');

    if (search.articleId) {
      query.andWhere('stockMovement.articleId = :articleId', {
        articleId: search.articleId,
      });
    }
    if (search.type) {
      query.andWhere('stockMovement.type = :type', { type: search.type });
    }
    if (pageSize > 0 && search.currentPage !== undefined) {
      query.skip(currentPage * pageSize).take(pageSize);
    }

    const [items, count] = await query.getManyAndCount();
    return { items, count };
  }
}
