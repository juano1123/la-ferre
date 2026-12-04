import { Type } from 'class-transformer';
import { FileElementDto } from './file-element.dto';

export class FileElementsDto {
  @Type(() => FileElementDto)
  items: FileElementDto[];

  count: number;
}
