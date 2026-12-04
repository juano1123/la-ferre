import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerConfig } from 'src/config/logger/LoggerConfig';
import { Role } from 'src/entities/role.entity';
import { RoleRepository } from './role.repository';
import { RoleService } from './role.service';

@Module({
  imports: [
    CacheModule.register({
      ttl: 3600000, // 1 hour in milliseconds
      max: 100,
      isGlobal: false,
    }),
    TypeOrmModule.forFeature([Role]),
    LoggerConfig,
  ],
  providers: [RoleService, RoleRepository],
  exports: [RoleService],
})
export class RoleModule {}
