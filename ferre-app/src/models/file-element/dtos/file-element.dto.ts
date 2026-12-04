import { FileElementTypeEnum } from '../file-element-type.enum';

export class FileElementDto {
  id: string;

  name: string;

  url: string;

  type: FileElementTypeEnum;
}
