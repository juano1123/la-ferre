import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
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
import { DecodedTokenDto } from 'src/auth/dtos/decoded-token.dto';
import { BadRequestDto } from 'src/common/dtos/bad-request.dto';
import { ForbiddenRequestDto } from 'src/common/dtos/forbidden-request.dto';
import { UnauthorizedRequestDto } from 'src/common/dtos/unauthorized-request.dto';
import { Public } from '../../auth/strategies/constants';
import { Permission } from '../../common/decorators/permission.decorator';
import { Serialize } from '../../common/decorators/serialize.interceptor';
import { FindDto } from '../../common/dtos/find.dto';
import { NotFoundRequestDto } from '../../common/dtos/not-found-request.dto';
import { PermissionManager } from '../../common/guards/permission.guard/permissions';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { UserDto } from './dtos/user.dto';
import { UsersDto } from './dtos/users.dto';
import { UserService } from './user.service';

@ApiBearerAuth()
@ApiTags('User')
@Controller('user')
@ApiResponse({ status: 400, type: BadRequestDto })
@ApiResponse({ status: 401, type: UnauthorizedRequestDto })
@ApiResponse({ status: 403, type: ForbiddenRequestDto })
@ApiResponse({ status: 404, type: NotFoundRequestDto })
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @Permission(PermissionManager.User.Get)
  @ApiOperation({
    summary: 'Get all users',
    description:
      'Retrieve paginated list of users with search and filtering capabilities.',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search term to filter users',
    type: String,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number for pagination',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of items per page',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    type: UsersDto,
    description: 'Users retrieved successfully',
  })
  @Serialize(UsersDto)
  public async search(@Query() queryParams: FindDto): Promise<UsersDto> {
    return await this.userService.getAll(queryParams);
  }

  @Get(':id')
  @Permission(PermissionManager.User.Get)
  @ApiOperation({
    summary: 'Get user by ID',
    description:
      'Retrieve detailed information of a specific user including role information.',
  })
  @ApiParam({
    name: 'id',
    description: 'User unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: UserDto,
    description: 'User retrieved successfully',
  })
  @Serialize(UserDto)
  public async get(@Param('id') id: string): Promise<UserDto> {
    return await this.userService.get(id, ['role']);
  }

  @Post()
  @Public()
  @ApiOperation({
    summary: 'Create new user',
    description:
      'Register a new user account. This endpoint is public and does not require authentication.',
  })
  @ApiBody({
    type: CreateUserDto,
    description: 'User registration data',
  })
  @ApiResponse({
    status: 201,
    type: UserDto,
    description: 'User created successfully',
  })
  @Serialize(UserDto)
  public async create(@Body() body: CreateUserDto): Promise<UserDto> {
    return await this.userService.createUser(body);
  }

  @Patch()
  @Permission(PermissionManager.User.Update)
  @ApiOperation({
    summary: 'Update current user',
    description:
      'Update authenticated user profile information. Users can only update their own profile.',
  })
  @ApiBody({
    type: UpdateUserDto,
    description: 'User profile update data',
  })
  @ApiResponse({
    status: 200,
    type: UserDto,
    description: 'User updated successfully',
  })
  @Serialize(UserDto)
  public async update(
    @Body() body: UpdateUserDto,
    @Req() { user: decodedToken }: { user: DecodedTokenDto },
  ): Promise<UserDto> {
    return await this.userService.update(body, decodedToken);
  }

  @Delete()
  @Permission(PermissionManager.User.Delete)
  @ApiOperation({
    summary: 'Delete current user',
    description:
      'Soft delete the authenticated user account. This action cannot be undone.',
  })
  @ApiResponse({
    status: 200,
    type: UserDto,
    description: 'User deleted successfully',
  })
  @Serialize(UserDto)
  public async delete(
    @Req() { user: decodedToken }: { user: DecodedTokenDto },
  ): Promise<UserDto> {
    return this.userService.delete(decodedToken.id);
  }
}
