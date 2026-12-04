import { BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';
import { User } from 'src/entities/user.entity';
import { RoleEnum } from 'src/models/role/role.enum';
import { UserService } from 'src/models/user/user.service';
import { v4 as uuidv4 } from 'uuid';
import { RefreshToken } from '../entities/refresh-token.entity';
import { AuthService } from './auth.service';
import { ResetPasswordDto } from './dtos/reset-password.dto';
import { ForgotPasswordDto } from './forgot-password/dtos/forgot-password.dto';
import { ForgotPasswordService } from './forgot-password/forgot-password.service';
import { RefreshTokenService } from './refresh-token/refresh-token.service';

const hashPassword = (password): string => {
  const salt = bcrypt.genSaltSync();
  return bcrypt.hashSync(password, salt);
};

const resetPasswordDto: ResetPasswordDto = {
  code: 'code',
  email: 'test@test.com',
  password: 'pass',
};

const date = new Date();
date.setDate(date.getDate() + 1);

const forgotPassword: ForgotPasswordDto = {
  code: 'code',
  email: 'test@test.com',
  expirationDate: date,
};

const user: User = {
  id: uuidv4(),
  email: 'email@email.com',
  firstName: 'firstName',
  lastName: 'lastName',
  password: hashPassword('password'),
  deletedAt: null,
  role: {
    id: uuidv4(),
    name: RoleEnum.User,
    permissions: [{ id: uuidv4(), name: 'Permission', roleId: uuidv4() }],
  },
  roleId: uuidv4(),
};
const refreshToken: RefreshToken = {
  value: hashPassword('token'),
  userId: user.id,
  id: uuidv4(),
};

const mockEnv: NodeJS.ProcessEnv = {
  JWT_SECRET: 'secret',
};

process.env = mockEnv;

describe('AuthService', () => {
  let authService: AuthService;
  let jwtService: JwtService;
  let userService: UserService;
  let forgotPasswordService: ForgotPasswordService;

  const mockUserService: Partial<UserService> = {
    getBy: jest.fn(async () => {
      return Promise.resolve(user);
    }),
    updatePassword: jest.fn(async () => {
      return Promise.resolve();
    }),
  };
  const mockRefreshTokenService: Partial<RefreshTokenService> = {
    create: jest.fn(async () => {
      return Promise.resolve(null);
    }),
    findByUserId: jest.fn(async () => {
      return Promise.resolve(refreshToken);
    }),
    update: jest.fn(async () => {
      return Promise.resolve(refreshToken);
    }),
    delete: jest.fn(async () => {
      return Promise.resolve();
    }),
  };
  const mockForgotPasswordService: Partial<ForgotPasswordService> = {
    create: jest.fn(async () => {
      return Promise.resolve(null);
    }),
    deleteDuplicates: jest.fn(async () => {
      return Promise.resolve(null);
    }),
    getForgotPassword: jest.fn(async () => {
      return Promise.resolve(forgotPassword);
    }),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: process.env.JWT_SECRET,
          signOptions: { expiresIn: '60m' },
        }),
      ],
      providers: [
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn(() => {
              return 'Ok';
            }),
          },
        },
        AuthService,
        { provide: UserService, useValue: mockUserService },
        { provide: RefreshTokenService, useValue: mockRefreshTokenService },
        { provide: ForgotPasswordService, useValue: mockForgotPasswordService },
      ],
    }).compile();

    forgotPasswordService = module.get(ForgotPasswordService);
    userService = module.get(UserService);
    authService = module.get(AuthService);
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should return access token with email, id and roleId', async () => {
      const { accessToken } = await authService.login({
        ...user,
        password: 'password',
      });
      const decodedToken = jwtService.decode(accessToken);
      expect(decodedToken['email']).toBe(user.email);
      expect(decodedToken['id']).toBe(user.id);
      expect(decodedToken['roleId']).toBe(user.role.id);
    });

    it('should return bad request exception if user is null', async () => {
      const getBySpy = jest
        .spyOn(userService, 'getBy')
        .mockResolvedValueOnce(null);

      await expect(
        authService.login({ email: 'email@test.com', password: '' }),
      ).rejects.toThrow(BadRequestException);

      expect(getBySpy).toHaveBeenCalled();
    });

    it('should return bad request exception if passwords do not match', async () => {
      const getBySpy = jest.spyOn(userService, 'getBy');

      await expect(
        authService.login({ email: 'email@test.com', password: '' }),
      ).rejects.toThrow(BadRequestException);

      expect(getBySpy).toHaveBeenCalled();
    });
  });

  describe('refreshToken', () => {
    it('should return access token with email, id and roleId', async () => {
      const { accessToken } = await authService.refreshToken(user.id, 'token');
      const decodedToken = jwtService.decode(accessToken);
      expect(decodedToken['email']).toBe(user.email);
      expect(decodedToken['id']).toBe(user.id);
      expect(decodedToken['roleId']).toBe(user.role.id);
    });
    it('should return bad request exception if user is null', async () => {
      expect(authService.refreshToken(user.id, '')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('logout', () => {
    it('should return access token with email, id and roleId', async () => {
      const result = await authService.logout(user.id);
      expect(result).toBe(void 0);
    });
  });

  describe('forgotPassword', () => {
    it('should return access token with email, id and roleId', async () => {
      const result = await authService.forgotPassword({ email: user.email });
      expect(result).toBe('Ok');
    });
  });

  describe('resetPassword', () => {
    it('should return success message', async () => {
      const getForgotPasswordSpy = jest.spyOn(
        forgotPasswordService,
        'getForgotPassword',
      );
      const updatePasswordSpy = jest.spyOn(userService, 'updatePassword');
      const deleteDuplicatesSpy = jest.spyOn(
        forgotPasswordService,
        'deleteDuplicates',
      );

      const result = await authService.resetPassword(resetPasswordDto);

      expect(getForgotPasswordSpy).toHaveBeenCalled();
      expect(updatePasswordSpy).toHaveBeenCalled();
      expect(deleteDuplicatesSpy).toHaveBeenCalled();
      expect(result).toBe('Ok');
    });

    it('should return bad request if token already expired', async () => {
      const yesterday = new Date();
      yesterday.setDate(-1);
      forgotPassword.expirationDate = yesterday;
      const getForgotPasswordSpy = jest.spyOn(
        forgotPasswordService,
        'getForgotPassword',
      );
      const updatePasswordSpy = jest.spyOn(userService, 'updatePassword');
      const deleteDuplicatesSpy = jest.spyOn(
        forgotPasswordService,
        'deleteDuplicates',
      );

      await expect(authService.resetPassword(resetPasswordDto)).rejects.toThrow(
        BadRequestException,
      );

      expect(getForgotPasswordSpy).toHaveBeenCalled();
      expect(updatePasswordSpy).not.toHaveBeenCalled();
      expect(deleteDuplicatesSpy).not.toHaveBeenCalled();
    });
  });
});
