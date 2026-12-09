import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerConfig } from 'src/config/logger/LoggerConfig';
import { Customer } from '../../entities/customer.entity';
import { StockMovement } from '../../entities/stock-movement.entity';
import { CustomerController } from './customer.controller';
import { CustomerRepository } from './customer.repository';
import { CustomerService } from './customer.service';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, StockMovement]), LoggerConfig],
  providers: [CustomerService, CustomerRepository],
  controllers: [CustomerController],
  exports: [CustomerService],
})
export class CustomerModule {}
