import {
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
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
import { FileElementDto } from './dtos/file-element.dto';
import { FileElementsDto } from './dtos/file-elements-dto';
import { FileElementService } from './file-element.service';

const MAX_SIZE = 1000000;
const FILE_TYPES = '.(png|pdf)';

@ApiBearerAuth()
@ApiTags('File Element')
@Controller('file-element')
@ApiResponse({ status: 400, type: BadRequestDto })
@ApiResponse({ status: 401, type: UnauthorizedRequestDto })
@ApiResponse({ status: 403, type: ForbiddenRequestDto })
@ApiResponse({ status: 404, type: NotFoundRequestDto })
export class FileElementController {
  constructor(private readonly fileElementService: FileElementService) {}

  @Post()
  @Permission(PermissionManager.FileElement.Create)
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({
    summary: 'Upload files',
    description:
      'Upload one or multiple files. Supported formats: PNG, PDF. Maximum size: 1MB per file.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Files to upload',
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    type: [FileElementDto],
    description: 'Files uploaded successfully',
  })
  public async uploadFile(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_SIZE }),
          new FileTypeValidator({ fileType: FILE_TYPES }),
        ],
      }),
    )
    files: Array<Express.Multer.File>,
  ): Promise<FileElementDto[]> {
    return await this.fileElementService.uploadFiles(files);
  }

  @Get()
  @Permission(PermissionManager.FileElement.Get)
  @ApiOperation({
    summary: 'Get all files',
    description:
      'Retrieve paginated list of uploaded files with search capabilities.',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search term to filter files by name',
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
    type: FileElementsDto,
    description: 'Files retrieved successfully',
  })
  @Serialize(FileElementsDto)
  public async search(@Query() queryParams: FindDto): Promise<FileElementsDto> {
    return await this.fileElementService.getAll(queryParams);
  }

  @Get(':id')
  @Permission(PermissionManager.FileElement.Get)
  @ApiOperation({
    summary: 'Get file by ID',
    description: 'Retrieve detailed information of a specific uploaded file.',
  })
  @ApiParam({
    name: 'id',
    description: 'File unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: FileElementDto,
    description: 'File information retrieved successfully',
  })
  @Serialize(FileElementDto)
  public async get(@Param('id') id: string): Promise<FileElementDto> {
    return await this.fileElementService.get(id);
  }

  @Delete(':id')
  @Permission(PermissionManager.FileElement.Delete)
  @ApiOperation({
    summary: 'Delete file',
    description: 'Soft delete an uploaded file. This action cannot be undone.',
  })
  @ApiParam({
    name: 'id',
    description: 'File unique identifier',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: FileElementDto,
    description: 'File deleted successfully',
  })
  @Serialize(FileElementDto)
  public async delete(@Param('id') id: string): Promise<FileElementDto> {
    console.log(id);
    return this.fileElementService.delete(id);
  }
}
