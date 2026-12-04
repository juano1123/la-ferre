import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileElement } from '../../entities/file-element.entity';
import { FileElementController } from './file-element.controller';
import { FileElementRepository } from './file-element.repository';
import { FileElementService } from './file-element.service';
import { AWSStorageStrategy } from './storage-strategy/aws-storage.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([FileElement])],
  providers: [
    FileElementService,
    FileElementRepository,
    {
      provide: 'StorageStrategy',
      useClass: AWSStorageStrategy,
    },
  ],
  controllers: [FileElementController],
})
export class FileElementModule {}
