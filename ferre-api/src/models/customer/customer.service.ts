import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { FindDto } from '../../common/dtos/find.dto';
import { Customer } from '../../entities/customer.entity';
import { I18nTranslations } from '../../generated/i18n.generated';
import { CustomerDocumentTypeEnum } from './customer-document-type.enum';
import { CustomerRepository } from './customer.repository';
import { CreateCustomerDto } from './dtos/create-customer.dto';
import { CustomerDetailDto } from './dtos/customer-detail.dto';
import { CustomerDto } from './dtos/customer.dto';
import { CustomersDto } from './dtos/customers.dto';
import { UpdateCustomerDto } from './dtos/update-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    private readonly customerRepository: CustomerRepository,
    private readonly i18nService: I18nService<I18nTranslations>,
  ) {}

  public async getAll(search: FindDto): Promise<CustomersDto> {
    const result = await this.customerRepository.getAll(
      {
        ...search,
        searchFields: ['name', 'documentNumber', 'email', 'phone'],
      },
      [],
      { name: 'ASC' },
    );
    return { count: result.count, items: result.items };
  }

  public async get(id: string): Promise<CustomerDetailDto> {
    const customer = await this.getCustomerEntity(id);
    const stats = await this.customerRepository.getExitStats(id);
    return { ...customer, stats };
  }

  public async create(body: CreateCustomerDto): Promise<CustomerDto> {
    const name = body.name.trim();
    const documentNumber = this.normalizeDocument(body.documentNumber);

    if (documentNumber) {
      await this.validateDocument(documentNumber);
    }

    return await this.customerRepository.create({
      ...body,
      name,
      documentNumber: documentNumber ?? null,
      documentType: body.documentType ?? CustomerDocumentTypeEnum.Ci,
    });
  }

  public async update(
    id: string,
    body: UpdateCustomerDto,
  ): Promise<CustomerDto> {
    const customer = await this.getCustomerEntity(id);
    const name = body.name !== undefined ? body.name.trim() : customer.name;
    const documentNumber =
      body.documentNumber !== undefined
        ? this.normalizeDocument(body.documentNumber)
        : customer.documentNumber;

    if (documentNumber) {
      await this.validateDocument(documentNumber, id);
    }

    return await this.customerRepository.update(customer, {
      ...body,
      name,
      documentNumber: documentNumber ?? null,
      documentType: body.documentType ?? customer.documentType,
    });
  }

  public async delete(id: string): Promise<CustomerDto> {
    const customer = await this.getCustomerEntity(id);
    return await this.customerRepository.softRemove(customer);
  }

  private async getCustomerEntity(id: string): Promise<Customer> {
    const customer = await this.customerRepository.get(id);
    if (!customer) {
      throw new NotFoundException(
        this.i18nService.translate('index.CUSTOMER.NOT_FOUND', {
          args: { id },
        }),
      );
    }
    return customer;
  }

  private async validateDocument(
    documentNumber: string,
    excludeId?: string,
  ): Promise<void> {
    const existing = await this.customerRepository.findByDocumentNumber(
      documentNumber,
      excludeId,
    );
    if (existing) {
      throw new BadRequestException(
        this.i18nService.translate('index.CUSTOMER.UNIQUE_DOCUMENT'),
      );
    }
  }

  private normalizeDocument(
    documentNumber?: string | null,
  ): string | undefined {
    const normalized = documentNumber
      ?.trim()
      .toUpperCase()
      .replace(/[.\s-]/g, '');
    return normalized || undefined;
  }
}
