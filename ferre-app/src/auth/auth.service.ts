import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';
import { omit } from 'src/common/utils/utils';
import { UserDto } from 'src/models/user/dtos/user.dto';
import { compareHash } from '../common/utils/compare-hash';
import { I18nTranslations } from '../generated/i18n.generated';
import { UserService } from '../models/user/user.service';
import { LoginDto } from './dtos/login.dto';
import { ResetPasswordDto } from './dtos/reset-password.dto';
import { SuccessLoginDto } from './dtos/success-login.dto';
import { CreateForgotPasswordDto } from './forgot-password/dtos/create-forgot-password.dto';
import { ForgotPasswordService } from './forgot-password/forgot-password.service';
import { RefreshTokenService } from './refresh-token/refresh-token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly tokenService: RefreshTokenService,
    private readonly forgotPasswordService: ForgotPasswordService,
    private readonly i18nService: I18nService<I18nTranslations>,
  ) {}

  public async login(input: LoginDto): Promise<SuccessLoginDto> {
    const user = await this.validateUser(input);

    const [accessToken, refreshToken] = this.getTokens(user);

    await this.tokenService.create({ userId: user.id, value: refreshToken });

    return {
      permissions: user.role.permissions.map((p) => p.name),
      accessToken,
      refreshToken,
    };
  }

  public async refreshToken(
    userId: string,
    token: string,
  ): Promise<SuccessLoginDto> {
    const tokenEntity = await this.tokenService.findByUserId(userId);
    const user = await this.userService.getBy('id', userId, [
      'role',
      'role.permissions',
    ]);
    if (!tokenEntity || !user || !compareHash(token, tokenEntity.value)) {
      throw new NotFoundException(
        this.i18nService.translate('index.USER.NOT_FOUND', {
          args: { userId },
        }),
      );
    }

    const [accessToken, refreshToken] = this.getTokens(user);
    await this.tokenService.update({ userId, value: refreshToken });

    return {
      permissions: user.role.permissions.map((p) => p.name),
      accessToken,
      refreshToken,
    };
  }

  public async logout(id: string): Promise<void> {
    await this.tokenService.delete(id);
  }

  public async forgotPassword(input: CreateForgotPasswordDto): Promise<string> {
    await this.forgotPasswordService.create(input);
    return this.i18nService.translate('index.SUCCESS.OK');
  }

  public async resetPassword(input: ResetPasswordDto): Promise<string> {
    const forgotPasswordEntity =
      await this.forgotPasswordService.getForgotPassword(
        input.email,
        input.code,
      );
    if (forgotPasswordEntity.expirationDate.getTime() > new Date().getTime()) {
      await this.userService.updatePassword(input.email, input.password);
      await this.forgotPasswordService.deleteDuplicates(input.email);
      return this.i18nService.translate('index.SUCCESS.OK');
    } else {
      throw new BadRequestException(
        this.i18nService.translate('index.FORGOT_PASSWORD.CODE_EXPIRED'),
      );
    }
  }

  private getTokens(user: UserDto): [string, string] {
    const accessToken = this.jwtService.sign({
      id: user.id,
      email: user.email,
      roleId: user.role.id,
      roleName: user.role.name,
      firstName: user.firstName,
      lastName: user.lastName,
    });
    const refreshToken = this.jwtService.sign(
      {
        id: user.id,
        email: user.email,
        roleId: user.role.id,
        roleName: user.role.name,
        firstName: user.firstName,
        lastName: user.lastName,
        isRefreshToken: true,
      },
      { expiresIn: '7d' },
    );
    return [accessToken, refreshToken];
  }

  private async validateUser(input: LoginDto): Promise<UserDto> {
    const user = await this.userService.getBy('email', input.email, [
      'role',
      'role.permissions',
    ]);
    if (user) {
      if (await bcrypt.compare(input.password, user.password)) {
        return omit(user, ['password', 'deletedAt']);
      } else {
        throw new BadRequestException(
          this.i18nService.translate('index.AUTH_STRATEGY.INVALID_CREDENTIALS'),
        );
      }
    } else {
      throw new BadRequestException(
        this.i18nService.translate('index.AUTH_STRATEGY.INVALID_CREDENTIALS'),
      );
    }
  }
}
