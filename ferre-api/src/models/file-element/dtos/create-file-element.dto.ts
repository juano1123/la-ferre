import { FileElementTypeEnum } from '../file-element-type.enum';

export class CreateFileElementDto {
  name: string;

  url: string;

  type: FileElementTypeEnum;

  storageKey: string;
}
