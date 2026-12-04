import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { FindOptionsOrder } from 'typeorm';
import { FindDto } from '../../common/dtos/find.dto';
import { FileElement } from '../../entities/file-element.entity';
import { I18nTranslations } from '../../generated/i18n.generated';
import { FileElementDto } from './dtos/file-element.dto';
import { FileElementsDto } from './dtos/file-elements-dto';
import { FileElementTypeEnum } from './file-element-type.enum';
import { FileElementRepository } from './file-element.repository';
import { StorageStrategy } from './storage-strategy/storage.strategy';

@Injectable()
export class FileElementService {
  constructor(
    private readonly fileElementRepository: FileElementRepository,
    private readonly i18nService: I18nService<I18nTranslations>,
    @Inject('StorageStrategy')
    private readonly storageStrategy: StorageStrategy,
  ) {}

  public async uploadFiles(
    files: Array<Express.Multer.File>,
  ): Promise<FileElementDto[]> {
    const elements: FileElementDto[] = [];
    for (const file of files) {
      const uploadedFile = await this.storageStrategy.upload(file);
      const result = await this.fileElementRepository.create({
        name: file.fieldname,
        type: this.getType(file.mimetype),
        url: uploadedFile.url,
        storageKey: uploadedFile.key,
      });
      elements.push(result);
    }

    return elements;
  }

  public async getAll(search: FindDto): Promise<FileElementsDto> {
    const orderBy: FindOptionsOrder<FileElement> = { createdAt: 'DESC' };
    const result = await this.fileElementRepository.getAll(search, [], orderBy);
    return { count: result.count, items: result.items };
  }

  public async get(id: string): Promise<FileElementDto> {
    return await this.getFileElementEntity(id);
  }

  public async delete(id: string): Promise<FileElementDto> {
    const fileElement = await this.getFileElementEntity(id);
    await this.storageStrategy.delete(fileElement.storageKey);
    return await this.fileElementRepository.softRemove(fileElement);
  }

  private async getFileElementEntity(id: string): Promise<FileElement> {
    const fileElement = await this.fileElementRepository.get(id);
    if (!fileElement) {
      throw new NotFoundException(
        this.i18nService.translate('index.FILE_ELEMENT.NOT_FOUND', {
          args: { id },
        }),
      );
    }
    return fileElement;
  }

  private getType(mimeType: string): FileElementTypeEnum {
    switch (mimeType) {
      case 'image/png':
        return FileElementTypeEnum.Image;
      case 'application/pdf':
        return FileElementTypeEnum.Pdf;
      default:
        return FileElementTypeEnum.Other;
    }
  }
}
