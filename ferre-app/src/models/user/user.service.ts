import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';
import { DecodedTokenDto } from 'src/auth/dtos/decoded-token.dto';
import { FindOptionsOrder } from 'typeorm';
import { FindDto } from '../../common/dtos/find.dto';
import { User } from '../../entities/user.entity';
import { I18nTranslations } from '../../generated/i18n.generated';
import { RoleDto } from '../role/dtos/role.dto';
import { RoleEnum } from '../role/role.enum';
import { RoleService } from '../role/role.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { UserDto } from './dtos/user.dto';
import { UsersDto } from './dtos/users.dto';
import { UserRelations, UserRepository } from './user.repository';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly i18nService: I18nService<I18nTranslations>,
    private readonly roleService: RoleService,
  ) {}

  public async getAll(search: FindDto): Promise<UsersDto> {
    const orderBy: FindOptionsOrder<User> = { firstName: 'ASC' };
    const result = await this.userRepository.getAll(search, [], orderBy);
    return { count: result.count, items: result.items };
  }

  public async get(id: string, relations: UserRelations): Promise<UserDto> {
    return await this.getUserEntity(id, relations);
  }

  public async createUser(body: CreateUserDto): Promise<UserDto> {
    const role = await this.roleService.getBy('name', RoleEnum.User);
    if (!role)
      throw new BadRequestException(
        this.i18nService.translate('index.ROLE.NOT_FOUND'),
      );
    return await this.create(body, role);
  }

  public async update(
    body: UpdateUserDto,
    decodedToken: DecodedTokenDto,
  ): Promise<UserDto> {
    const id = decodedToken.id;
    const userRecord = await this.getUserEntity(id);
    if (body.email) {
      await this.validateEmail(body.email, id);
    }
    return await this.userRepository.update(userRecord, body);
  }

  public async delete(id: string): Promise<UserDto> {
    const user = await this.getUserEntity(id);
    return await this.userRepository.softRemove(user);
  }

  public async getBy(
    columnName: string,
    value: string,
    relations: UserRelations,
  ): Promise<UserDto> {
    return await this.userRepository.getBy(columnName, value, relations);
  }

  public async updatePassword(email: string, password: string): Promise<void> {
    const hashedPassword = await this.hashPassword(password);
    await this.userRepository.updatePassword(email, hashedPassword);
  }

  private async getUserEntity(
    id: string,
    relations?: UserRelations,
  ): Promise<User> {
    const user = await this.userRepository.get(id, relations);
    if (!user) {
      throw new NotFoundException(
        this.i18nService.translate('index.USER.NOT_FOUND', { args: { id } }),
      );
    }
    return user;
  }

  private async validateEmail(email: string, userId?: string): Promise<void> {
    const emailIsValid = await this.userRepository.validateEmail(email, userId);
    if (!emailIsValid)
      throw new BadRequestException(
        this.i18nService.translate('index.USER.UNIQUE_USER'),
      );
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return await bcrypt.hash(password, salt);
  }

  private async create(body: CreateUserDto, role: RoleDto): Promise<User> {
    await this.validateEmail(body.email);
    const hashedPassword = await this.hashPassword(body.password);
    return await this.userRepository.create({
      ...body,
      roleId: role.id,
      password: hashedPassword,
    });
  }
}
