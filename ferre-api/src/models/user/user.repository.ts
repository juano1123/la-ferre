import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { User } from '../../entities/user.entity';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';

export type UserRelations = ('role' | 'role.permissions')[];
@Injectable()
export class UserRepository extends PostgresGenericRepository<
  User,
  CreateUserDto,
  UpdateUserDto,
  UserRelations
> {
  constructor(
    @InjectRepository(User)
    private readonly model: Repository<User>,
  ) {
    super(model);
  }

  public async validateEmail(email: string, userId?: string): Promise<boolean> {
    let query: FindOptionsWhere<User> = {
      email,
    };
    if (userId) {
      query = {
        ...query,
        id: Not(userId),
      };
    }
    const userExist = await this.model.findOne({
      where: query,
    });
    return !userExist;
  }

  public async updatePassword(email: string, password: string): Promise<void> {
    const user = await this.model.findOne({ where: { email: email } });
    user.password = password;
    this.model.save(user);
  }
}
