import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { ForgotPassword } from '../../entities/forgot-password.entity';
import { ForgotPasswordDto } from './dtos/forgot-password.dto';

export type ForgotPasswordRelations = [];
@Injectable()
export class ForgotPasswordRepository extends PostgresGenericRepository<
  ForgotPassword,
  ForgotPasswordDto,
  ForgotPasswordDto,
  ForgotPasswordRelations
> {
  constructor(
    @InjectRepository(ForgotPassword)
    private readonly model: Repository<ForgotPassword>,
  ) {
    super(model);
  }

  public async findByEmailAndCode(
    email: string,
    code: string,
  ): Promise<ForgotPasswordDto> {
    return this.model.findOne({
      where: { email: email, code: code },
    });
  }
}
