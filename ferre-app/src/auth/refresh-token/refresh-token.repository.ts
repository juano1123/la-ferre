import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { RefreshToken } from '../../entities/refresh-token.entity';
import { CreateRefreshTokenDto } from './dtos/create-refresh-token.dto';

export type RefreshTokenRelations = [];
@Injectable()
export class RefreshTokenRepository extends PostgresGenericRepository<
  RefreshToken,
  CreateRefreshTokenDto,
  CreateRefreshTokenDto,
  RefreshTokenRelations
> {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly model: Repository<RefreshToken>,
  ) {
    super(model);
  }
}
