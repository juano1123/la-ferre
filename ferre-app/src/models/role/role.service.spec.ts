import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Cache as CacheManager } from 'cache-manager';
import { I18nService } from 'nestjs-i18n';
import { LoggerConfig } from 'src/config/logger/LoggerConfig';
import { Role } from 'src/entities/role.entity';
import { v4 as uuidv4 } from 'uuid';
import { CreatePermissionDto } from './dtos/create-permission.dto';
import { CreateRoleDto } from './dtos/create-role.dto';
import { RoleEnum } from './role.enum';
import { RoleRepository } from './role.repository';
import { RoleService } from './role.service';

const permissionInput: CreatePermissionDto = {
  name: 'newPermission',
};

const roleInput: CreateRoleDto = {
  name: RoleEnum.User,
  permissions: [permissionInput],
};

const role: Role = { ...roleInput, id: uuidv4() } as Role;

describe('RoleService', () => {
  let roleService: RoleService;
  let roleRepository: RoleRepository;
  let cacheManager: CacheManager;

  const mockRoleRepository: Partial<RoleRepository> = {
    create: jest.fn((role: CreateRoleDto) =>
      Promise.resolve({ ...role, id: uuidv4() } as Role),
    ),
    getBy: jest.fn(async () => {
      return Promise.resolve(role);
    }),
    get: jest.fn(),
  };

  const mockCacheManager: Partial<CacheManager> = {
    get: jest.fn(),
    set: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [LoggerConfig],
      providers: [
        RoleService,
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn(),
          },
        },
        { provide: RoleRepository, useValue: mockRoleRepository },
        { provide: CACHE_MANAGER, useValue: mockCacheManager },
      ],
    }).compile();

    roleService = module.get(RoleService);
    roleRepository = module.get(RoleRepository);
    cacheManager = module.get(CACHE_MANAGER);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should return role', async () => {
      const createRoleSpy = jest.spyOn(roleRepository, 'create');
      const getBySpy = jest
        .spyOn(roleRepository, 'getBy')
        .mockResolvedValueOnce(null);

      const response = await roleService.create(roleInput);

      expect(createRoleSpy).toHaveBeenCalled();
      expect(getBySpy).toHaveBeenCalled();
      expect(response.id).toBeTruthy();
      expect(response.name).toBe(roleInput.name);
      expect(response.permissions.length).toBe(roleInput.permissions.length);
    });
    it('should return BadRequestException if role already exist', async () => {
      const createRoleSpy = jest.spyOn(roleRepository, 'create');
      jest.spyOn(roleRepository, 'getBy');

      await expect(roleService.create(roleInput)).rejects.toThrow(
        BadRequestException,
      );
      expect(createRoleSpy).not.toHaveBeenCalled();
    });
  });

  describe('get', () => {
    it('should not call the database if the role exists in the cache', async () => {
      const cacheGetSpy = jest
        .spyOn(cacheManager, 'get')
        .mockResolvedValueOnce(JSON.stringify(role));
      const cacheSetSpy = jest.spyOn(cacheManager, 'set');
      const roleRepositoryGetSpy = jest.spyOn(roleRepository, 'get');

      await roleService.get(uuidv4());

      expect(cacheGetSpy).toHaveBeenCalledTimes(1);
      expect(cacheSetSpy).not.toHaveBeenCalled();
      expect(roleRepositoryGetSpy).not.toHaveBeenCalled();
    });

    it('should call the database and cache if the role does not exist in the cache', async () => {
      const roleRepositoryGetSpy = jest
        .spyOn(roleRepository, 'get')
        .mockResolvedValueOnce(role);
      const cacheGetSpy = jest
        .spyOn(cacheManager, 'get')
        .mockResolvedValueOnce(null);
      const cacheSetSpy = jest.spyOn(cacheManager, 'set');

      await roleService.get(uuidv4());

      expect(cacheSetSpy).toHaveBeenCalledTimes(1);
      expect(cacheGetSpy).toHaveBeenCalledTimes(1);
      expect(roleRepositoryGetSpy).toHaveBeenCalledTimes(1);
    });

    it('should return null if the role does not exist', async () => {
      const roleRepositoryGetSpy = jest
        .spyOn(roleRepository, 'get')
        .mockResolvedValueOnce(null);
      const cacheGetSpy = jest
        .spyOn(cacheManager, 'get')
        .mockResolvedValueOnce(null);
      const cacheSetSpy = jest.spyOn(cacheManager, 'set');

      const response = await roleService.get(uuidv4());

      expect(response).not.toBeTruthy();
      expect(cacheGetSpy).toHaveBeenCalledTimes(1);
      expect(roleRepositoryGetSpy).toHaveBeenCalledTimes(1);
      expect(cacheSetSpy).not.toHaveBeenCalledTimes(1);
    });
  });

  describe('getBy', () => {
    it('should return role', async () => {
      const getBySpy = jest.spyOn(roleRepository, 'getBy');

      const response = await roleService.getBy('name', RoleEnum.User);

      expect(getBySpy).toHaveBeenCalled();

      expect(response.id).toBeTruthy();
    });
  });
});
