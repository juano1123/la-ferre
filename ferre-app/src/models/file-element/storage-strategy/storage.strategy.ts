export class StorageFileDto {
  url: string;
  key: string;
}

export interface StorageStrategy {
  upload(file: Express.Multer.File): Promise<StorageFileDto>;

  delete(key: string): Promise<void>;
}
