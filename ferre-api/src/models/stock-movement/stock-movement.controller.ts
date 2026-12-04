import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Permission } from '../../common/decorators/permission.decorator';
import { Serialize } from '../../common/decorators/serialize.interceptor';
import { BadRequestDto } from '../../common/dtos/bad-request.dto';
import { ForbiddenRequestDto } from '../../common/dtos/forbidden-request.dto';
import { NotFoundRequestDto } from '../../common/dtos/not-found-request.dto';
import { UnauthorizedRequestDto } from '../../common/dtos/unauthorized-request.dto';
import { PermissionManager } from '../../common/guards/permission.guard/permissions';
import { CreateStockMovementDto } from './dtos/create-stock-movement.dto';
import { FindStockMovementsDto } from './dtos/find-stock-movements.dto';
import { StockMovementDto } from './dtos/stock-movement.dto';
import { StockMovementsDto } from './dtos/stock-movements.dto';
import { StockMovementService } from './stock-movement.service';

@ApiBearerAuth()
@ApiTags('Stock Movement')
@Controller('stock-movement')
@ApiResponse({ status: 400, type: BadRequestDto })
@ApiResponse({ status: 401, type: UnauthorizedRequestDto })
@ApiResponse({ status: 403, type: ForbiddenRequestDto })
@ApiResponse({ status: 404, type: NotFoundRequestDto })
export class StockMovementController {
  constructor(private readonly stockMovementService: StockMovementService) {}

  @Get()
  @Permission(PermissionManager.StockMovement.Get)
  @ApiOperation({
    summary: 'Get stock movements',
    description:
      'Retrieve a paginated list of stock movements, optionally filtered by article and type.',
  })
  @ApiQuery({
    name: 'articleId',
    required: false,
    description: 'Filter movements by article ID',
    type: String,
  })
  @ApiQuery({
    name: 'type',
    required: false,
    description: 'Filter movements by type',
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
    type: StockMovementsDto,
    description: 'Stock movements retrieved successfully',
  })
  @Serialize(StockMovementsDto)
  public async getAll(
    @Query() queryParams: FindStockMovementsDto,
  ): Promise<StockMovementsDto> {
    return await this.stockMovementService.getAll(queryParams);
  }

  @Post()
  @Permission(PermissionManager.StockMovement.Create)
  @ApiOperation({
    summary: 'Create stock movement',
    description:
      'Register an entry, exit or adjustment. Entry and exit require a positive quantity; adjustment accepts a signed quantity. Negative stock is not allowed.',
  })
  @ApiBody({
    type: CreateStockMovementDto,
    description: 'Stock movement data',
  })
  @ApiResponse({
    status: 201,
    type: StockMovementDto,
    description: 'Stock movement created successfully',
  })
  @Serialize(StockMovementDto)
  public async create(
    @Body() body: CreateStockMovementDto,
  ): Promise<StockMovementDto> {
    return await this.stockMovementService.create(body);
  }
}
