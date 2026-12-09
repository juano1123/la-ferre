import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Permission } from '../../common/decorators/permission.decorator';
import { Serialize } from '../../common/decorators/serialize.interceptor';
import { BadRequestDto } from '../../common/dtos/bad-request.dto';
import { FindDto } from '../../common/dtos/find.dto';
import { ForbiddenRequestDto } from '../../common/dtos/forbidden-request.dto';
import { NotFoundRequestDto } from '../../common/dtos/not-found-request.dto';
import { UnauthorizedRequestDto } from '../../common/dtos/unauthorized-request.dto';
import { PermissionManager } from '../../common/guards/permission.guard/permissions';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dtos/create-customer.dto';
import { CustomerDetailDto } from './dtos/customer-detail.dto';
import { CustomerDto } from './dtos/customer.dto';
import { CustomersDto } from './dtos/customers.dto';
import { UpdateCustomerDto } from './dtos/update-customer.dto';

@ApiBearerAuth()
@ApiTags('Customer')
@Controller('customer')
@ApiResponse({ status: 400, type: BadRequestDto })
@ApiResponse({ status: 401, type: UnauthorizedRequestDto })
@ApiResponse({ status: 403, type: ForbiddenRequestDto })
@ApiResponse({ status: 404, type: NotFoundRequestDto })
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Get()
  @Permission(PermissionManager.Customer.Get)
  @ApiOperation({
    summary: 'Get all customers',
    description:
      'Retrieve a paginated list of customers with search by name, document, email or phone.',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search term to filter customers',
    type: String,
  })
  @ApiQuery({
    name: 'currentPage',
    required: false,
    description: 'Page number for pagination (0-based)',
    type: Number,
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    description: 'Number of items per page',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    type: CustomersDto,
    description: 'Customers retrieved successfully',
  })
  @Serialize(CustomersDto)
  public async search(@Query() queryParams: FindDto): Promise<CustomersDto> {
    return await this.customerService.getAll(queryParams);
  }

  @Get(':id')
  @Permission(PermissionManager.Customer.Get)
  @ApiOperation({
    summary: 'Get customer by ID',
    description:
      'Retrieve detailed information of a specific customer, including aggregated statistics of their stock exits.',
  })
  @ApiParam({
    name: 'id',
    description: 'Customer unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: CustomerDetailDto,
    description: 'Customer retrieved successfully',
  })
  @Serialize(CustomerDetailDto)
  public async get(@Param('id') id: string): Promise<CustomerDetailDto> {
    return await this.customerService.get(id);
  }

  @Post()
  @Permission(PermissionManager.Customer.Create)
  @ApiOperation({
    summary: 'Create customer',
    description: 'Create a new customer in the registry.',
  })
  @ApiBody({
    type: CreateCustomerDto,
    description: 'Customer data',
  })
  @ApiResponse({
    status: 201,
    type: CustomerDto,
    description: 'Customer created successfully',
  })
  @Serialize(CustomerDto)
  public async create(@Body() body: CreateCustomerDto): Promise<CustomerDto> {
    return await this.customerService.create(body);
  }

  @Patch(':id')
  @Permission(PermissionManager.Customer.Update)
  @ApiOperation({
    summary: 'Update customer',
    description: 'Update an existing customer.',
  })
  @ApiParam({
    name: 'id',
    description: 'Customer unique identifier',
    type: String,
  })
  @ApiBody({
    type: UpdateCustomerDto,
    description: 'Customer data to update',
  })
  @ApiResponse({
    status: 200,
    type: CustomerDto,
    description: 'Customer updated successfully',
  })
  @Serialize(CustomerDto)
  public async update(
    @Param('id') id: string,
    @Body() body: UpdateCustomerDto,
  ): Promise<CustomerDto> {
    return await this.customerService.update(id, body);
  }

  @Delete(':id')
  @Permission(PermissionManager.Customer.Delete)
  @ApiOperation({
    summary: 'Delete customer',
    description:
      'Soft delete a customer while preserving stock movement history.',
  })
  @ApiParam({
    name: 'id',
    description: 'Customer unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: CustomerDto,
    description: 'Customer deleted successfully',
  })
  @Serialize(CustomerDto)
  public async delete(@Param('id') id: string): Promise<CustomerDto> {
    return await this.customerService.delete(id);
  }
}
