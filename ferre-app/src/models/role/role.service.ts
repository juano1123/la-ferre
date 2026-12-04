import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { I18nService } from 'nestjs-i18n';
import { Role } from 'src/entities/role.entity';
import { I18nTranslations } from '../../generated/i18n.generated';
import { CreateRoleDto } from './dtos/create-role.dto';
import { RoleDto } from './dtos/role.dto';
import { RoleRepository } from './role.repository';

@Injectable()
export class RoleService {
  constructor(
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
    private readonly roleRepository: RoleRepository,
    private readonly i18nService: I18nService<I18nTranslations>,
  ) {}

  public async create(role: CreateRoleDto): Promise<RoleDto> {
    await this.validate(role);
    return this.roleRepository.create(role);
  }

  public async get(id: string): Promise<RoleDto> {
    const keyValueToSearch = `ROLE:${id}`;

    try {
      const stringFromCache =
        await this.cacheManager.get<string>(keyValueToSearch);
      if (stringFromCache) {
        const roleFromCache: Role = JSON.parse(stringFromCache);
        return roleFromCache;
      }
    } catch (error) {
      console.error('Cache error:', error);
    }

    const role = await this.roleRepository.get(id, ['permissions']);

    try {
      if (role) {
        await this.cacheManager.set(
          keyValueToSearch,
          JSON.stringify(role),
          3600,
        );
      }
    } catch (error) {
      console.error('Cache set error:', error);
    }

    return role;
  }

  public async getBy(column: string, value: string): Promise<RoleDto> {
    return this.roleRepository.getBy(column, value, ['permissions']);
  }

  private async validate(role: CreateRoleDto): Promise<void> {
    const roleExist = await this.roleRepository.getBy('name', role.name);
    if (roleExist)
      throw new BadRequestException(
        this.i18nService.translate('index.ROLE.ALREADY_EXIST'),
      );
  }
}
