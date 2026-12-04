import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Public } from './auth/strategies/constants';

@ApiBearerAuth()
@ApiTags('Health Check')
@Controller('health-check')
export class HealthCheckController {
  @Get()
  @Public()
  @ApiOperation({
    summary: 'Health check endpoint',
    description:
      'Check if the API is running and healthy. This endpoint is public and does not require authentication.',
  })
  @ApiResponse({
    status: 200,
    description: 'API is healthy and running',
  })
  public async get(): Promise<void> {
    return;
  }
}
