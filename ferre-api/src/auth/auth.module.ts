import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ForgotPassword } from '../entities/forgot-password.entity';
import { RefreshToken } from '../entities/refresh-token.entity';
import { UserModule } from '../models/user/user.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ForgotPasswordRepository } from './forgot-password/forgot-password.repository';
import { ForgotPasswordService } from './forgot-password/forgot-password.service';
import { RefreshTokenRepository } from './refresh-token/refresh-token.repository';
import { RefreshTokenService } from './refresh-token/refresh-token.service';
import { jwtConstants } from './strategies/constants';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshTokenStrategy } from './strategies/refresh-token.strategy';

@Module({
  imports: [
    ConfigModule,
    UserModule,
    PassportModule,
    JwtModule.register({
      secret: jwtConstants.secret,

      signOptions: {
        expiresIn: (process.env.ACCESS_TOKEN_EXPIRES_IN ?? '1h') as any,
      },
    }),
    TypeOrmModule.forFeature([RefreshToken, ForgotPassword]),
  ],
  providers: [
    AuthService,
    JwtStrategy,
    RefreshTokenStrategy,
    RefreshTokenService,
    RefreshTokenRepository,
    ForgotPasswordService,
    ForgotPasswordRepository,
  ],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
