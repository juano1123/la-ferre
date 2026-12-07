import {
  MiddlewareConsumer,
  Module,
  NestModule,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_PIPE } from '@nestjs/core/constants';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { GlobalModule } from './common/global.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionGuard } from './common/guards/permission.guard';
import { LoggerMiddleware } from './common/middlewares/logger.middleware';
import options from './config/database/orm';
import { HealthCheckController } from './health-check.controller';
import { ArticleModule } from './models/article/article.module';
import { CategoryModule } from './models/category/category.module';
import { CustomerModule } from './models/customer/customer.module';
import { FileElementModule } from './models/file-element/file-element.module';
import { RoleModule } from './models/role/role.module';
import { StockMovementModule } from './models/stock-movement/stock-movement.module';
import { UserModule } from './models/user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(options as TypeOrmModuleOptions),
    GlobalModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: Number(process.env.THROTTLE_LIMIT ?? 10),
      },
    ]),
    UserModule,
    AuthModule,
    RoleModule,
    FileElementModule,
    CategoryModule,
    CustomerModule,
    ArticleModule,
    StockMovementModule,
  ],
  controllers: [HealthCheckController],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
      }),
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
