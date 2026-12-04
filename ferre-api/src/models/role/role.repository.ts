import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { Role } from 'src/entities/role.entity';
import { CreateRoleDto } from './dtos/create-role.dto';
import { UpdateRoleDto } from './dtos/update-role.dto';

export type RoleRelations = 'permissions'[];
@Injectable()
export class RoleRepository extends PostgresGenericRepository<
  Role,
  CreateRoleDto,
  UpdateRoleDto,
  RoleRelations
> {
  constructor(
    @InjectRepository(Role)
    private readonly model: Repository<Role>,
  ) {
    super(model);
  }
}
