import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerConfig } from 'src/config/logger/LoggerConfig';
import { Article } from '../../entities/article.entity';
import { StockMovement } from '../../entities/stock-movement.entity';
import { StockMovementController } from './stock-movement.controller';
import { StockMovementRepository } from './stock-movement.repository';
import { StockMovementService } from './stock-movement.service';

@Module({
  imports: [TypeOrmModule.forFeature([StockMovement, Article]), LoggerConfig],
  providers: [StockMovementService, StockMovementRepository],
  controllers: [StockMovementController],
  exports: [StockMovementService],
})
export class StockMovementModule {}
