import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { I18nService } from 'nestjs-i18n';
import { LoggerConfig } from 'src/config/logger/LoggerConfig';
import { User } from 'src/entities/user.entity';
import { v4 as uuidv4 } from 'uuid';
import { DecodedTokenDto } from '../../auth/dtos/decoded-token.dto';
import { Role } from '../../entities/role.entity';
import { RoleEnum } from '../role/role.enum';
import { RoleService } from '../role/role.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { UserRepository } from './user.repository';
import { UserService } from './user.service';

const userInput: CreateUserDto = {
  email: 'email@email.com',
  firstName: 'firstName',
  lastName: 'lastName',
  password: 'password',
};

const role: Role = {
  id: uuidv4(),
  name: RoleEnum.User,
  permissions: [],
};

const user: User = {
  ...userInput,
  id: uuidv4(),
  role: role,
  roleId: role.id,
};

const decodedToken: DecodedTokenDto = {
  id: uuidv4(),
  email: '',
  roleId: '',
  roleName: RoleEnum.User,
};

describe('UserService', () => {
  let userService: UserService;
  let userRepository: UserRepository;
  let roleService: RoleService;

  const mockUserRepository: Partial<UserRepository> = {
    get: jest.fn(() => Promise.resolve(user)),
    update: jest.fn((userInput) => {
      Object.assign(user, userInput);
      return Promise.resolve(user);
    }),
    validateEmail: jest.fn(() => Promise.resolve(true)),
    create: jest.fn(() => Promise.resolve(user)),
    softRemove: jest.fn(() =>
      Promise.resolve({ ...user, deletedAt: new Date() } as User),
    ),
    getAll: jest.fn(() =>
      Promise.resolve({ count: 3, items: [user, user, user] }),
    ),
    getBy: jest.fn(() => Promise.resolve(user)),
    updatePassword: jest.fn(() => Promise.resolve()),
  };

  const mockRoleService: Partial<RoleService> = {
    getBy: jest.fn(async () => {
      return Promise.resolve(role);
    }),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [LoggerConfig],
      providers: [
        UserService,
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn(),
          },
        },
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
        {
          provide: RoleService,
          useValue: mockRoleService,
        },
      ],
    }).compile();

    userService = module.get(UserService);
    userRepository = module.get(UserRepository);
    roleService = module.get(RoleService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should return user', async () => {
      const validateEmailSpy = jest.spyOn(userRepository, 'validateEmail');
      const getRole = jest.spyOn(roleService, 'getBy');
      const response = await userService.createUser(userInput);

      expect(response.id).toBeTruthy();
      expect(response.email).toBe(userInput.email);
      expect(response.firstName).toBe(userInput.firstName);
      expect(response.lastName).toBe(userInput.lastName);
      expect(validateEmailSpy).toHaveBeenCalled();
      expect(getRole).toHaveBeenCalled();
    });

    it('should return BadRequestException if email already exist', async () => {
      jest.spyOn(userRepository, 'validateEmail').mockResolvedValueOnce(false);
      await expect(userService.createUser(userInput)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should return BadRequestException if the role does not exist', async () => {
      jest.spyOn(roleService, 'getBy').mockResolvedValueOnce(null);
      await expect(userService.createUser(userInput)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('update', () => {
    it('should return user', async () => {
      const validateEmailSpy = jest.spyOn(userRepository, 'validateEmail');
      const response = await userService.update(userInput, decodedToken);

      expect(response.id).toBeTruthy();
      expect(response.email).toBe(userInput.email);
      expect(response.firstName).toBe(userInput.firstName);
      expect(response.lastName).toBe(userInput.lastName);
      expect(validateEmailSpy).toHaveBeenCalledTimes(1);
    });
    it('should return NotFoundException if user not exist', async () => {
      jest.spyOn(userRepository, 'get').mockResolvedValueOnce(null);
      await expect(userService.update(userInput, decodedToken)).rejects.toThrow(
        NotFoundException,
      );
    });
    it('should return BadRequestException if email already exist', async () => {
      jest.spyOn(userRepository, 'validateEmail').mockResolvedValueOnce(false);
      await expect(userService.update(userInput, decodedToken)).rejects.toThrow(
        BadRequestException,
      );
    });
    it('should return user if send empty object', async () => {
      const response = await userService.update(
        {} as UpdateUserDto,
        decodedToken,
      );
      expect(response.id).toBeTruthy();
    });
  });

  describe('delete', () => {
    it('should return user', async () => {
      const response = await userService.delete(uuidv4());
      expect(response.id).toBeTruthy();
    });
    it('should return NotFoundException if user not exist', async () => {
      jest.spyOn(userRepository, 'get').mockResolvedValueOnce(null);
      await expect(userService.delete(uuidv4())).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getAll', () => {
    it('should return user', async () => {
      const getAll = jest.spyOn(userRepository, 'getAll');
      const response = await userService.getAll({ search: '' });
      expect(response.count).toBe(3);
      expect(response.items).toHaveLength(3);
      expect(getAll).toHaveBeenCalled();
    });
  });

  describe('get', () => {
    it('should return user', async () => {
      const get = jest.spyOn(userRepository, 'get');
      const response = await userService.get(user.id, []);
      expect(response.id).toBe(user.id);
      expect(get).toHaveBeenCalled();
    });
  });

  describe('getBy', () => {
    it('should return user', async () => {
      const getBy = jest.spyOn(userRepository, 'getBy');
      const response = await userService.getBy('firstName', 'firstName', []);
      expect(response.id).toBe(user.id);
      expect(getBy).toHaveBeenCalled();
    });
  });

  describe('updatePassword', () => {
    it('should update the password', async () => {
      const updatePassword = jest.spyOn(userRepository, 'updatePassword');
      await userService.updatePassword(user.email, 'NewPass123$');
      expect(updatePassword).toHaveBeenCalled();
    });
  });
});
