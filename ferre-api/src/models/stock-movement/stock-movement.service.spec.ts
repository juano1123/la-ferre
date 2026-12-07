import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { I18nService } from 'nestjs-i18n';
import { StockMovement } from '../../entities/stock-movement.entity';
import { StockMovementTypeEnum } from './stock-movement-type.enum';
import {
  CustomerNotFoundError,
  InsufficientStockError,
  StockMovementRepository,
} from './stock-movement.repository';
import { StockMovementService } from './stock-movement.service';

const buildMovement = (
  overrides: Partial<StockMovement> = {},
): StockMovement => ({
  id: 'movement-id',
  articleId: 'article-id',
  type: StockMovementTypeEnum.Entry,
  quantity: 10,
  previousStock: 5,
  resultingStock: 15,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('StockMovementService', () => {
  let stockMovementService: StockMovementService;
  let stockMovementRepository: StockMovementRepository;

  const mockStockMovementRepository: Partial<StockMovementRepository> = {
    createWithStockUpdate: jest.fn(),
    getAllMovements: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        StockMovementService,
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn((key: string) => key),
          },
        },
        {
          provide: StockMovementRepository,
          useValue: mockStockMovementRepository,
        },
      ],
    }).compile();

    stockMovementService = module.get(StockMovementService);
    stockMovementRepository = module.get(StockMovementRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create an entry with a positive delta', async () => {
      const movement = buildMovement();
      jest
        .spyOn(stockMovementRepository, 'createWithStockUpdate')
        .mockResolvedValue(movement);

      const response = await stockMovementService.create({
        articleId: 'article-id',
        type: StockMovementTypeEnum.Entry,
        quantity: 10,
        reason: 'Compra',
      });

      expect(response).toBe(movement);
      expect(
        stockMovementRepository.createWithStockUpdate,
      ).toHaveBeenCalledWith(
        {
          articleId: 'article-id',
          type: StockMovementTypeEnum.Entry,
          quantity: 10,
          reason: 'Compra',
        },
        10,
      );
    });

    it('should create an exit with a negative delta', async () => {
      const movement = buildMovement({
        type: StockMovementTypeEnum.Exit,
        quantity: -4,
        previousStock: 15,
        resultingStock: 11,
      });
      jest
        .spyOn(stockMovementRepository, 'createWithStockUpdate')
        .mockResolvedValue(movement);

      const response = await stockMovementService.create({
        articleId: 'article-id',
        type: StockMovementTypeEnum.Exit,
        quantity: 4,
      });

      expect(response).toBe(movement);
      expect(
        stockMovementRepository.createWithStockUpdate,
      ).toHaveBeenCalledWith(
        {
          articleId: 'article-id',
          type: StockMovementTypeEnum.Exit,
          quantity: 4,
        },
        -4,
      );
    });

    it('should create an exit with a customer', async () => {
      const movement = buildMovement({
        type: StockMovementTypeEnum.Exit,
        quantity: -4,
        previousStock: 15,
        resultingStock: 11,
        customerId: 'customer-id',
      });
      jest
        .spyOn(stockMovementRepository, 'createWithStockUpdate')
        .mockResolvedValue(movement);

      const response = await stockMovementService.create({
        articleId: 'article-id',
        type: StockMovementTypeEnum.Exit,
        quantity: 4,
        customerId: 'customer-id',
      });

      expect(response).toBe(movement);
      expect(
        stockMovementRepository.createWithStockUpdate,
      ).toHaveBeenCalledWith(
        {
          articleId: 'article-id',
          type: StockMovementTypeEnum.Exit,
          quantity: 4,
          customerId: 'customer-id',
        },
        -4,
      );
    });

    it('should reject a customer on a non-exit movement', async () => {
      await expect(
        stockMovementService.create({
          articleId: 'article-id',
          type: StockMovementTypeEnum.Entry,
          quantity: 1,
          customerId: 'customer-id',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(
        stockMovementRepository.createWithStockUpdate,
      ).not.toHaveBeenCalled();
    });

    it('should create a positive adjustment', async () => {
      const movement = buildMovement({
        type: StockMovementTypeEnum.Adjustment,
        quantity: 3,
      });
      jest
        .spyOn(stockMovementRepository, 'createWithStockUpdate')
        .mockResolvedValue(movement);

      const response = await stockMovementService.create({
        articleId: 'article-id',
        type: StockMovementTypeEnum.Adjustment,
        quantity: 3,
      });

      expect(response).toBe(movement);
      expect(
        stockMovementRepository.createWithStockUpdate,
      ).toHaveBeenCalledWith(
        {
          articleId: 'article-id',
          type: StockMovementTypeEnum.Adjustment,
          quantity: 3,
        },
        3,
      );
    });

    it('should create a negative adjustment', async () => {
      const movement = buildMovement({
        type: StockMovementTypeEnum.Adjustment,
        quantity: -2,
      });
      jest
        .spyOn(stockMovementRepository, 'createWithStockUpdate')
        .mockResolvedValue(movement);

      const response = await stockMovementService.create({
        articleId: 'article-id',
        type: StockMovementTypeEnum.Adjustment,
        quantity: -2,
      });

      expect(response).toBe(movement);
      expect(
        stockMovementRepository.createWithStockUpdate,
      ).toHaveBeenCalledWith(
        {
          articleId: 'article-id',
          type: StockMovementTypeEnum.Adjustment,
          quantity: -2,
        },
        -2,
      );
    });

    it('should return BadRequestException for an invalid entry quantity', async () => {
      await expect(
        stockMovementService.create({
          articleId: 'article-id',
          type: StockMovementTypeEnum.Entry,
          quantity: 0,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should return BadRequestException for an invalid exit quantity', async () => {
      await expect(
        stockMovementService.create({
          articleId: 'article-id',
          type: StockMovementTypeEnum.Exit,
          quantity: -1,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should return BadRequestException for a zero adjustment', async () => {
      await expect(
        stockMovementService.create({
          articleId: 'article-id',
          type: StockMovementTypeEnum.Adjustment,
          quantity: 0,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should return BadRequestException if stock is insufficient', async () => {
      jest
        .spyOn(stockMovementRepository, 'createWithStockUpdate')
        .mockRejectedValue(new InsufficientStockError());

      await expect(
        stockMovementService.create({
          articleId: 'article-id',
          type: StockMovementTypeEnum.Exit,
          quantity: 100,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should return NotFoundException if the article does not exist', async () => {
      jest
        .spyOn(stockMovementRepository, 'createWithStockUpdate')
        .mockResolvedValue(null);

      await expect(
        stockMovementService.create({
          articleId: 'missing-article',
          type: StockMovementTypeEnum.Entry,
          quantity: 1,
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return NotFoundException if the customer does not exist', async () => {
      jest
        .spyOn(stockMovementRepository, 'createWithStockUpdate')
        .mockRejectedValue(new CustomerNotFoundError());

      await expect(
        stockMovementService.create({
          articleId: 'article-id',
          type: StockMovementTypeEnum.Exit,
          quantity: 1,
          customerId: 'missing-customer',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getAll', () => {
    it('should return movements filtered by article, type and customer', async () => {
      const movement = buildMovement();
      jest
        .spyOn(stockMovementRepository, 'getAllMovements')
        .mockResolvedValue({ items: [movement], count: 1 });

      const response = await stockMovementService.getAll({
        articleId: 'article-id',
        type: StockMovementTypeEnum.Entry,
        customerId: 'customer-id',
      });

      expect(response).toEqual({ items: [movement], count: 1 });
      expect(stockMovementRepository.getAllMovements).toHaveBeenCalledWith({
        articleId: 'article-id',
        type: StockMovementTypeEnum.Entry,
        customerId: 'customer-id',
      });
    });
  });
});
