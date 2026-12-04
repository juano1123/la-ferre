import { NotFoundException } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';
import { v4 as uuidv4 } from 'uuid';
import { RefreshToken } from '../../entities/refresh-token.entity';
import { CreateRefreshTokenDto } from './dtos/create-refresh-token.dto';
import { RefreshTokenRepository } from './refresh-token.repository';
import { RefreshTokenService } from './refresh-token.service';

const hashValue = (value): string => {
  const salt = bcrypt.genSaltSync();
  return bcrypt.hashSync(value, salt);
};

const createRefreshToken: CreateRefreshTokenDto = {
  value: 'token',
  userId: uuidv4(),
};

const refreshToken: RefreshToken = {
  value: hashValue('token'),
  userId: createRefreshToken.userId,
  id: uuidv4(),
};

const mockEnv: NodeJS.ProcessEnv = {
  JWT_SECRET: 'secret',
};

process.env = mockEnv;

describe('RefreshTokenService', () => {
  let refreshTokenService: RefreshTokenService;
  let refreshTokenRepository: RefreshTokenRepository;
  const mockRefreshTokenRepository: Partial<RefreshTokenRepository> = {
    create: jest.fn(async () => {
      return Promise.resolve(refreshToken);
    }),
    getBy: jest.fn(async () => {
      return Promise.resolve(refreshToken);
    }),
    update: jest.fn(async () => {
      return Promise.resolve(refreshToken);
    }),
    delete: jest.fn(async () => {
      return Promise.resolve();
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
            translate: jest.fn(),
          },
        },
        RefreshTokenService,
        {
          provide: RefreshTokenRepository,
          useValue: mockRefreshTokenRepository,
        },
      ],
    }).compile();
    refreshTokenService = module.get(RefreshTokenService);
    refreshTokenRepository = module.get(RefreshTokenRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should return the updated refresh token', async () => {
      const getBySpy = jest.spyOn(refreshTokenRepository, 'getBy');
      const updateSpy = jest.spyOn(refreshTokenRepository, 'update');
      const createSpy = jest.spyOn(refreshTokenRepository, 'create');

      const response = await refreshTokenService.create(createRefreshToken);

      expect(getBySpy).toHaveBeenCalled();
      expect(createSpy).not.toHaveBeenCalled();
      expect(updateSpy).toHaveBeenCalled();
      expect(response.value).toBeTruthy();
    });

    it('should return the created refresh token', async () => {
      const getBySpy = jest
        .spyOn(refreshTokenRepository, 'getBy')
        .mockResolvedValueOnce(null);
      const updateSpy = jest.spyOn(refreshTokenRepository, 'update');
      const createSpy = jest.spyOn(refreshTokenRepository, 'create');

      const response = await refreshTokenService.create(createRefreshToken);

      expect(getBySpy).toHaveBeenCalled();
      expect(createSpy).toHaveBeenCalled();
      expect(updateSpy).not.toHaveBeenCalled();
      expect(response.userId).toBeTruthy();
    });
  });

  describe('delete', () => {
    it('should delete the refresh token', async () => {
      const getBySpy = jest.spyOn(refreshTokenRepository, 'getBy');
      const deleteSpy = jest.spyOn(refreshTokenRepository, 'delete');

      await refreshTokenService.delete(createRefreshToken.userId);

      expect(getBySpy).toHaveBeenCalled();
      expect(deleteSpy).toHaveBeenCalled();
    });

    it('should return NotFoundException if userId is null', async () => {
      await expect(refreshTokenService.delete(null)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should return the updated refresh token', async () => {
      const getBySpy = jest.spyOn(refreshTokenRepository, 'getBy');
      const updateSpy = jest.spyOn(refreshTokenRepository, 'update');

      const response = await refreshTokenService.update(createRefreshToken);

      expect(getBySpy).toHaveBeenCalled();
      expect(updateSpy).toHaveBeenCalled();
      expect(response.value).toBeTruthy();
    });
  });
});
