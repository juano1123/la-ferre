import { BadRequestException, Inject, LoggerService } from '@nestjs/common';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { I18nService } from 'nestjs-i18n';
import { I18nTranslations } from '../../../generated/i18n.generated';
import { StorageFileDto, StorageStrategy } from './storage.strategy';

export class AWSStorageStrategy implements StorageStrategy {
  private readonly s3: S3Client;
  private bucket: string;

  constructor(
    private readonly i18nService: I18nService<I18nTranslations>,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: LoggerService,
  ) {
    this.s3 = new S3Client({
      region: process.env.AWS_REGION ?? 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });
    this.bucket = process.env.AWS_BUCKET;
  }

  public async upload(file: Express.Multer.File): Promise<StorageFileDto> {
    const key = `${file.originalname}-${crypto.randomUUID()}`;

    try {
      const upload = new Upload({
        client: this.s3,
        params: {
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        },
      });

      const result = await upload.done();
      const url =
        result.Location ??
        `https://${this.bucket}.s3.${process.env.AWS_REGION ?? 'us-east-1'}.amazonaws.com/${key}`;

      return { url, key: result.Key ?? key };
    } catch (e) {
      this.logger.error(`AWS error: ${e}`);
      throw new BadRequestException(
        this.i18nService.translate('index.FILE_ELEMENT.ERROR_UPLOADING'),
      );
    }
  }

  public async delete(key: string): Promise<void> {
    try {
      await this.s3.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );
    } catch (e) {
      this.logger.error(`AWS error: ${e}`);
      throw new BadRequestException(
        this.i18nService.translate('index.FILE_ELEMENT.ERROR_DELETING'),
      );
    }
  }
}
