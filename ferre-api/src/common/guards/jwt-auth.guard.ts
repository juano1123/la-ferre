import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { JsonWebTokenError } from 'jsonwebtoken';
import { I18nService } from 'nestjs-i18n';
import { I18nTranslations } from 'src/generated/i18n.generated';
import { IS_PUBLIC_KEY } from '../../auth/strategies/constants';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private reflector: Reflector,
    private readonly i18nService: I18nService<I18nTranslations>,
  ) {
    super();
  }

  handleRequest(err: any, user: any, info: any, context: any, status: any) {
    if (
      info &&
      (info instanceof JsonWebTokenError || info.message == 'No auth token')
    ) {
      throw new UnauthorizedException(
        this.i18nService.translate('index.AUTH_STRATEGY.UNAUTHORIZED'),
      );
    }

    return super.handleRequest(err, user, info, context, status);
  }

  public canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    return super.canActivate(context);
  }
}
