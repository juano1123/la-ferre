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
import { CategoryService } from './category.service';
import { CategoriesDto } from './dtos/categories.dto';
import { CategoryTreeDto } from './dtos/category-tree.dto';
import { CategoryDto } from './dtos/category.dto';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { UpdateCategoryDto } from './dtos/update-category.dto';

@ApiBearerAuth()
@ApiTags('Category')
@Controller('category')
@ApiResponse({ status: 400, type: BadRequestDto })
@ApiResponse({ status: 401, type: UnauthorizedRequestDto })
@ApiResponse({ status: 403, type: ForbiddenRequestDto })
@ApiResponse({ status: 404, type: NotFoundRequestDto })
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @Permission(PermissionManager.Category.Get)
  @ApiOperation({
    summary: 'Get all categories',
    description:
      'Retrieve a paginated list of categories with search capabilities.',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search term to filter categories',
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
    type: CategoriesDto,
    description: 'Categories retrieved successfully',
  })
  @Serialize(CategoriesDto)
  public async search(@Query() queryParams: FindDto): Promise<CategoriesDto> {
    return await this.categoryService.getAll(queryParams);
  }

  @Get('tree')
  @Permission(PermissionManager.Category.Get)
  @ApiOperation({
    summary: 'Get category tree',
    description: 'Retrieve all categories organized as a tree.',
  })
  @ApiResponse({
    status: 200,
    type: [CategoryTreeDto],
    description: 'Category tree retrieved successfully',
  })
  @Serialize(CategoryTreeDto)
  public async getTree(): Promise<CategoryTreeDto[]> {
    return await this.categoryService.getTree();
  }

  @Get(':id')
  @Permission(PermissionManager.Category.Get)
  @ApiOperation({
    summary: 'Get category by ID',
    description: 'Retrieve detailed information of a specific category.',
  })
  @ApiParam({
    name: 'id',
    description: 'Category unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: CategoryDto,
    description: 'Category retrieved successfully',
  })
  @Serialize(CategoryDto)
  public async get(@Param('id') id: string): Promise<CategoryDto> {
    return await this.categoryService.get(id);
  }

  @Post()
  @Permission(PermissionManager.Category.Create)
  @ApiOperation({
    summary: 'Create category',
    description: 'Create a new category or subcategory.',
  })
  @ApiBody({
    type: CreateCategoryDto,
    description: 'Category data',
  })
  @ApiResponse({
    status: 201,
    type: CategoryDto,
    description: 'Category created successfully',
  })
  @Serialize(CategoryDto)
  public async create(@Body() body: CreateCategoryDto): Promise<CategoryDto> {
    return await this.categoryService.create(body);
  }

  @Patch(':id')
  @Permission(PermissionManager.Category.Update)
  @ApiOperation({
    summary: 'Update category',
    description: 'Update an existing category.',
  })
  @ApiParam({
    name: 'id',
    description: 'Category unique identifier',
    type: String,
  })
  @ApiBody({
    type: UpdateCategoryDto,
    description: 'Category data to update',
  })
  @ApiResponse({
    status: 200,
    type: CategoryDto,
    description: 'Category updated successfully',
  })
  @Serialize(CategoryDto)
  public async update(
    @Param('id') id: string,
    @Body() body: UpdateCategoryDto,
  ): Promise<CategoryDto> {
    return await this.categoryService.update(id, body);
  }

  @Delete(':id')
  @Permission(PermissionManager.Category.Delete)
  @ApiOperation({
    summary: 'Delete category',
    description:
      'Soft delete a category. It cannot be deleted if it has subcategories or articles.',
  })
  @ApiParam({
    name: 'id',
    description: 'Category unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: CategoryDto,
    description: 'Category deleted successfully',
  })
  @Serialize(CategoryDto)
  public async delete(@Param('id') id: string): Promise<CategoryDto> {
    return await this.categoryService.delete(id);
  }
}
