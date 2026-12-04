import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { I18nService } from 'nestjs-i18n';
import { LoggerConfig } from 'src/config/logger/LoggerConfig';
import { Readable } from 'stream';
import { v4 as uuidv4 } from 'uuid';
import { FileElement } from '../../entities/file-element.entity';
import { CreateFileElementDto } from './dtos/create-file-element.dto';
import { FileElementTypeEnum } from './file-element-type.enum';
import { FileElementRepository } from './file-element.repository';
import { FileElementService } from './file-element.service';
import { StorageStrategy } from './storage-strategy/storage.strategy';

const fileElementInput: CreateFileElementDto = {
  name: 'file',
  storageKey: 'key',
  type: FileElementTypeEnum.Image,
  url: 'url',
};

const fileElement: FileElement = {
  ...fileElementInput,
  id: uuidv4(),
};

const filePdf: Express.Multer.File = {
  originalname: 'file.pdf',
  mimetype: 'application/pdf',
  path: 'something',
  buffer: Buffer.from(''),
  fieldname: '',
  filename: '',
  destination: '',
  encoding: '',
  size: 12,
  stream: new Readable(),
};

const fileImage: Express.Multer.File = {
  originalname: 'image.png',
  mimetype: 'image/png',
  path: 'something',
  buffer: Buffer.from(''),
  fieldname: '',
  filename: '',
  destination: '',
  encoding: '',
  size: 12,
  stream: new Readable(),
};

const fileOther: Express.Multer.File = {
  originalname: 'other.txt',
  mimetype: 'other',
  path: 'something',
  buffer: Buffer.from(''),
  fieldname: '',
  filename: '',
  destination: '',
  encoding: '',
  size: 12,
  stream: new Readable(),
};

describe('FileElementService', () => {
  let fileElementService: FileElementService;
  let fileElementRepository: FileElementRepository;
  let storageStrategy: StorageStrategy;

  const mockFileElementRepository: Partial<FileElementRepository> = {
    get: jest.fn(() => Promise.resolve(fileElement)),
    update: jest.fn((fileElementInput) => {
      Object.assign(fileElement, fileElementInput);
      return Promise.resolve(fileElement);
    }),
    create: jest.fn(() => Promise.resolve(fileElement)),
    softRemove: jest.fn(() =>
      Promise.resolve({ ...fileElement, deletedAt: new Date() } as FileElement),
    ),
    getAll: jest.fn(() =>
      Promise.resolve({
        count: 3,
        items: [fileElement, fileElement, fileElement],
      }),
    ),
  };

  const mockStorageStrategy: Partial<StorageStrategy> = {
    upload: jest.fn(async () => {
      return Promise.resolve({ url: 'url', key: 'key' });
    }),
    delete: jest.fn(async () => {
      return Promise.resolve();
    }),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [LoggerConfig],
      providers: [
        FileElementService,
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn(),
          },
        },
        {
          provide: FileElementRepository,
          useValue: mockFileElementRepository,
        },
        {
          provide: 'StorageStrategy',
          useValue: mockStorageStrategy,
        },
      ],
    }).compile();

    fileElementService = module.get(FileElementService);
    fileElementRepository = module.get(FileElementRepository);
    storageStrategy = module.get('StorageStrategy');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('uploadFiles', () => {
    it('should return FileElements', async () => {
      const uploadSpy = jest.spyOn(storageStrategy, 'upload');
      const createSpy = jest.spyOn(fileElementRepository, 'create');

      const response = await fileElementService.uploadFiles([
        filePdf,
        fileImage,
        fileOther,
      ]);

      expect(uploadSpy).toHaveBeenCalledTimes(3);
      expect(createSpy).toHaveBeenCalled();
      expect(response.length).toBe(3);
    });
  });

  describe('getAll', () => {
    it('should return file elements', async () => {
      const getAllSpy = jest.spyOn(fileElementRepository, 'getAll');

      const response = await fileElementService.getAll({ search: '' });

      expect(response.count).toBe(3);
      expect(response.items).toHaveLength(3);
      expect(getAllSpy).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete the file elements', async () => {
      const getSpy = jest.spyOn(fileElementRepository, 'get');
      const deleteSpy = jest.spyOn(fileElementRepository, 'softRemove');

      await fileElementService.delete(fileElement.id);

      expect(deleteSpy).toHaveBeenCalled();
      expect(getSpy).toHaveBeenCalled();
    });
  });

  describe('get', () => {
    it('should return file element', async () => {
      const getSpy = jest.spyOn(fileElementRepository, 'get');

      const response = await fileElementService.get(fileElement.id);

      expect(response.id).toBe(fileElement.id);
      expect(getSpy).toHaveBeenCalled();
    });

    it('should throw not found exception if does not exist', async () => {
      const get = jest
        .spyOn(fileElementRepository, 'get')
        .mockResolvedValueOnce(null);

      await expect(fileElementService.get(fileElement.id)).rejects.toThrow(
        NotFoundException,
      );
      expect(get).toHaveBeenCalled();
    });
  });
});
