import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { I18nService } from 'nestjs-i18n';
import { v4 as uuidv4 } from 'uuid';
import { RoleDto } from '../../models/role/dtos/role.dto';
import { RoleEnum } from '../../models/role/role.enum';
import { UserDto } from '../../models/user/dtos/user.dto';
import { UserService } from '../../models/user/user.service';
import { ForgotPassword } from './../../entities/forgot-password.entity';
import { CreateForgotPasswordDto } from './dtos/create-forgot-password.dto';
import { ForgotPasswordRepository } from './forgot-password.repository';
import { ForgotPasswordService } from './forgot-password.service';

const forgotPassword: ForgotPassword = {
  code: 'code',
  email: 'test@test.com',
  expirationDate: new Date(),
  id: uuidv4(),
};

const role: RoleDto = {
  id: uuidv4(),
  name: RoleEnum.User,
  permissions: [],
};

const user: UserDto = {
  email: 'email@email.com',
  firstName: 'firstName',
  lastName: 'lastName',
  password: 'password',
  id: uuidv4(),
  role: role,
};

const createForgotPassword: CreateForgotPasswordDto = {
  email: 'test@test.com',
};

describe('ForgotPasswordService', () => {
  let forgotPasswordService: ForgotPasswordService;
  let forgotPasswordRepository: ForgotPasswordRepository;
  let userService: UserService;

  const mockForgotPasswordRepository: Partial<ForgotPasswordRepository> = {
    create: jest.fn(async () => {
      return Promise.resolve(forgotPassword);
    }),
    getAll: jest.fn(async () => {
      return Promise.resolve({ items: [forgotPassword], count: 1 });
    }),
    findByEmailAndCode: jest.fn(async () => {
      return Promise.resolve(forgotPassword);
    }),
    delete: jest.fn(async () => {
      return Promise.resolve();
    }),
  };
  const mockUserService: Partial<UserService> = {
    getBy: jest.fn(async () => {
      return Promise.resolve(user);
    }),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn(),
          },
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
        ForgotPasswordService,
        {
          provide: ForgotPasswordRepository,
          useValue: mockForgotPasswordRepository,
        },
      ],
    }).compile();
    forgotPasswordService = module.get(ForgotPasswordService);
    forgotPasswordRepository = module.get(ForgotPasswordRepository);
    userService = module.get(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should return created forgotPassword', async () => {
      const getBySpy = jest.spyOn(userService, 'getBy');
      const getAllSpy = jest.spyOn(forgotPasswordRepository, 'getAll');
      const deleteSpy = jest.spyOn(forgotPasswordRepository, 'delete');
      const createSpy = jest.spyOn(forgotPasswordRepository, 'create');

      const response = await forgotPasswordService.create(createForgotPassword);

      expect(getBySpy).toHaveBeenCalled();
      expect(createSpy).toHaveBeenCalled();
      expect(getAllSpy).toHaveBeenCalled();
      expect(deleteSpy).toHaveBeenCalled();
      expect(response.email).toBe(forgotPassword.email);
    });

    it('should throw NotFoundException if the user does not exist', async () => {
      const getBySpy = jest
        .spyOn(userService, 'getBy')
        .mockResolvedValueOnce(null);

      await expect(
        forgotPasswordService.create(createForgotPassword),
      ).rejects.toThrow(NotFoundException);

      expect(getBySpy).toHaveBeenCalled();
    });
  });

  describe('getForgotPassword', () => {
    it('should return the forgotPassword', async () => {
      const findSpy = jest.spyOn(
        forgotPasswordRepository,
        'findByEmailAndCode',
      );

      const response = await forgotPasswordService.getForgotPassword(
        forgotPassword.email,
        forgotPassword.code,
      );
      expect(findSpy).toHaveBeenCalled();
      expect(response.email).toBe(forgotPassword.email);
    });

    it('should throw NotFoundException if the user does not exist', async () => {
      const getBySpy = jest
        .spyOn(forgotPasswordRepository, 'findByEmailAndCode')
        .mockResolvedValueOnce(null);

      await expect(
        forgotPasswordService.getForgotPassword(
          forgotPassword.email,
          forgotPassword.code,
        ),
      ).rejects.toThrow(NotFoundException);

      expect(getBySpy).toHaveBeenCalled();
    });
  });
});
