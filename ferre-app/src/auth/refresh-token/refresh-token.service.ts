import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';
import { RefreshToken } from '../../entities/refresh-token.entity';
import { I18nTranslations } from '../../generated/i18n.generated';
import { CreateRefreshTokenDto } from './dtos/create-refresh-token.dto';
import { RefreshTokenDto } from './dtos/refresh-token.dto';
import { RefreshTokenRepository } from './refresh-token.repository';

@Injectable()
export class RefreshTokenService {
  constructor(
    private readonly tokenRepository: RefreshTokenRepository,
    private readonly i18nService: I18nService<I18nTranslations>,
  ) {}

  public async create(body: CreateRefreshTokenDto): Promise<RefreshTokenDto> {
    const token = await this.findByUserId(body.userId);
    const hashedToken = await this.hashToken(body.value);
    body.value = hashedToken;

    if (token) {
      return this.tokenRepository.update(token, body);
    }

    return await this.tokenRepository.create(body);
  }

  public async delete(userId: string): Promise<void> {
    if (userId == null) {
      throw new NotFoundException(
        this.i18nService.translate('index.USER.NOT_FOUND', {
          args: { userId },
        }),
      );
    }
    const token = await this.findByUserId(userId);

    await this.tokenRepository.delete(token.id);
  }

  public async update(body: CreateRefreshTokenDto): Promise<RefreshTokenDto> {
    const token = await this.findByUserId(body.userId);
    const hashedToken = await this.hashToken(body.value);
    body.value = hashedToken;

    return await this.tokenRepository.update(token, body);
  }

  public async findByUserId(userId: string): Promise<RefreshToken> {
    return await this.tokenRepository.getBy('userId', userId, []);
  }

  private async hashToken(token: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return await bcrypt.hash(token, salt);
  }
}
