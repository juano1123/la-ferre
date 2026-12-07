import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { Customer } from '../../entities/customer.entity';
import { CreateCustomerDto } from './dtos/create-customer.dto';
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
}
