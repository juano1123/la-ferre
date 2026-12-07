import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { I18nTranslations } from '../../generated/i18n.generated';
import { CreateStockMovementDto } from './dtos/create-stock-movement.dto';
import { FindStockMovementsDto } from './dtos/find-stock-movements.dto';
import { StockMovementDto } from './dtos/stock-movement.dto';
import { StockMovementsDto } from './dtos/stock-movements.dto';
import { StockMovementTypeEnum } from './stock-movement-type.enum';
import {
  CustomerNotFoundError,
  InsufficientStockError,
  StockMovementRepository,
} from './stock-movement.repository';

const STOCK_DECIMALS = 3;

@Injectable()
export class StockMovementService {
  constructor(
    private readonly stockMovementRepository: StockMovementRepository,
    private readonly i18nService: I18nService<I18nTranslations>,
  ) {}

  public async create(body: CreateStockMovementDto): Promise<StockMovementDto> {
    const quantity = this.round(body.quantity, STOCK_DECIMALS);
    this.validateQuantity(body.type, quantity);
    this.validateCustomer(body.type, body.customerId);

    const delta =
      body.type === StockMovementTypeEnum.Exit ? -quantity : quantity;

    try {
      const movement = await this.stockMovementRepository.createWithStockUpdate(
        body,
        delta,
      );
      if (!movement) {
        throw new NotFoundException(
          this.i18nService.translate('index.STOCK_MOVEMENT.ARTICLE_NOT_FOUND', {
            args: { id: body.articleId },
          }),
        );
      }
      return movement;
    } catch (error) {
      if (error instanceof InsufficientStockError) {
        throw new BadRequestException(
          this.i18nService.translate('index.STOCK_MOVEMENT.INSUFFICIENT_STOCK'),
        );
      }
      if (error instanceof CustomerNotFoundError) {
        throw new NotFoundException(
          this.i18nService.translate('index.CUSTOMER.NOT_FOUND', {
            args: { id: body.customerId },
          }),
        );
      }
      throw error;
    }
  }

  public async getAll(
    search: FindStockMovementsDto,
  ): Promise<StockMovementsDto> {
    const result = await this.stockMovementRepository.getAllMovements(search);
    return { count: result.count, items: result.items };
  }

  private validateQuantity(
    type: StockMovementTypeEnum,
    quantity: number,
  ): void {
    const isValid =
      type === StockMovementTypeEnum.Adjustment ? quantity !== 0 : quantity > 0;

    if (!Number.isFinite(quantity) || !isValid) {
      throw new BadRequestException(
        this.i18nService.translate('index.STOCK_MOVEMENT.INVALID_QUANTITY'),
      );
    }
  }

  private validateCustomer(
    type: StockMovementTypeEnum,
    customerId?: string,
  ): void {
    if (customerId && type !== StockMovementTypeEnum.Exit) {
      throw new BadRequestException(
        this.i18nService.translate('index.STOCK_MOVEMENT.CUSTOMER_NOT_ALLOWED'),
      );
    }
  }

  private round(value: number, decimals: number): number {
    return Number(value.toFixed(decimals));
  }
}
