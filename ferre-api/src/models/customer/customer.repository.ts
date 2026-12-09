import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { Customer } from '../../entities/customer.entity';
import { StockMovement } from '../../entities/stock-movement.entity';
import { StockMovementTypeEnum } from '../stock-movement/stock-movement-type.enum';
import { CreateCustomerDto } from './dtos/create-customer.dto';
import { CustomerExitStatsDto } from './dtos/customer-detail.dto';
import { UpdateCustomerDto } from './dtos/update-customer.dto';

export type CustomerRelations = [];

@Injectable()
export class CustomerRepository extends PostgresGenericRepository<
  Customer,
  CreateCustomerDto,
  UpdateCustomerDto,
  CustomerRelations
> {
  constructor(
    @InjectRepository(Customer)
    private readonly model: Repository<Customer>,
    @InjectRepository(StockMovement)
    private readonly stockMovementModel: Repository<StockMovement>,
  ) {
    super(model);
  }

  public findByDocumentNumber(
    documentNumber: string,
    excludeId?: string,
  ): Promise<Customer> {
    const where: FindOptionsWhere<Customer> = { documentNumber };
    if (excludeId) {
      where.id = Not(excludeId);
    }
    return this.model.findOne({ where });
  }

  public async getExitStats(customerId: string): Promise<CustomerExitStatsDto> {
    const raw = await this.stockMovementModel
      .createQueryBuilder('movement')
      .select('COUNT(*)', 'totalExits')
      .addSelect('COALESCE(SUM(ABS(movement.quantity)), 0)', 'totalUnits')
      .addSelect('COUNT(DISTINCT movement.articleId)', 'distinctArticles')
      .addSelect('MAX(movement.createdAt)', 'lastExitAt')
      .where('movement.customerId = :customerId', { customerId })
      .andWhere('movement.type = :type', {
        type: StockMovementTypeEnum.Exit,
      })
      .getRawOne<{
        totalExits: string;
        totalUnits: string;
        distinctArticles: string;
        lastExitAt: Date | string | null;
      }>();

    return {
      totalExits: Number(raw?.totalExits ?? 0),
      totalUnits: Number(raw?.totalUnits ?? 0),
      distinctArticles: Number(raw?.distinctArticles ?? 0),
      lastExitAt: raw?.lastExitAt ? new Date(raw.lastExitAt) : null,
    };
  }
}
