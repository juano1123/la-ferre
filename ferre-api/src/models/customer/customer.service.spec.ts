import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { I18nService } from 'nestjs-i18n';
import { Customer } from '../../entities/customer.entity';
import { CustomerDocumentTypeEnum } from './customer-document-type.enum';
import { CustomerRepository } from './customer.repository';
import { CustomerService } from './customer.service';

const buildCustomer = (overrides: Partial<Customer> = {}): Customer => ({
  id: 'customer-id',
  name: 'Juan Pérez',
  documentType: CustomerDocumentTypeEnum.Ci,
  documentNumber: '41234567',
  email: 'juan@example.com',
  phone: '099 123 456',
  address: 'Av. 18 de Julio 1234',
  city: 'Montevideo',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('CustomerService', () => {
  let customerService: CustomerService;
  let customerRepository: CustomerRepository;

  const mockCustomerRepository: Partial<CustomerRepository> = {
    getAll: jest.fn(),
    get: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    softRemove: jest.fn(),
    findByDocumentNumber: jest.fn(),
    getExitStats: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        CustomerService,
        {
          provide: I18nService,
          useValue: {
            translate: jest.fn((key: string) => key),
          },
        },
        {
          provide: CustomerRepository,
          useValue: mockCustomerRepository,
        },
      ],
    }).compile();

    customerService = module.get(CustomerService);
    customerRepository = module.get(CustomerRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should search customers by their main fields', async () => {
      const customer = buildCustomer();
      jest
        .spyOn(customerRepository, 'getAll')
        .mockResolvedValue({ items: [customer], count: 1 });

      const response = await customerService.getAll({
        search: 'juan',
        currentPage: 0,
        pageSize: 10,
      });

      expect(response).toEqual({ items: [customer], count: 1 });
      expect(customerRepository.getAll).toHaveBeenCalledWith(
        {
          search: 'juan',
          currentPage: 0,
          pageSize: 10,
          searchFields: ['name', 'documentNumber', 'email', 'phone'],
        },
        [],
        { name: 'ASC' },
      );
    });
  });

  describe('get', () => {
    it('should return a customer with their exit statistics', async () => {
      const customer = buildCustomer();
      const stats = {
        totalExits: 3,
        totalUnits: 12.5,
        distinctArticles: 2,
        lastExitAt: new Date('2026-12-08T14:30:00.000Z'),
      };
      jest.spyOn(customerRepository, 'get').mockResolvedValue(customer);
      jest.spyOn(customerRepository, 'getExitStats').mockResolvedValue(stats);

      await expect(customerService.get('customer-id')).resolves.toEqual({
        ...customer,
        stats,
      });
      expect(customerRepository.getExitStats).toHaveBeenCalledWith(
        'customer-id',
      );
    });

    it('should return zeroed statistics when the customer has no exits', async () => {
      const customer = buildCustomer();
      const stats = {
        totalExits: 0,
        totalUnits: 0,
        distinctArticles: 0,
        lastExitAt: null,
      };
      jest.spyOn(customerRepository, 'get').mockResolvedValue(customer);
      jest.spyOn(customerRepository, 'getExitStats').mockResolvedValue(stats);

      await expect(customerService.get('customer-id')).resolves.toEqual({
        ...customer,
        stats,
      });
    });

    it('should return NotFoundException when the customer does not exist', async () => {
      jest.spyOn(customerRepository, 'get').mockResolvedValue(null);

      await expect(customerService.get('missing-id')).rejects.toThrow(
        NotFoundException,
      );
      expect(customerRepository.getExitStats).not.toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should normalize the document and default the type to CI', async () => {
      const customer = buildCustomer();
      jest
        .spyOn(customerRepository, 'findByDocumentNumber')
        .mockResolvedValue(null);
      jest.spyOn(customerRepository, 'create').mockResolvedValue(customer);

      const response = await customerService.create({
        name: '  Juan Pérez  ',
        documentNumber: '4.123.456-7',
      });

      expect(response).toBe(customer);
      expect(customerRepository.findByDocumentNumber).toHaveBeenCalledWith(
        '41234567',
        undefined,
      );
      expect(customerRepository.create).toHaveBeenCalledWith({
        name: 'Juan Pérez',
        documentNumber: '41234567',
        documentType: CustomerDocumentTypeEnum.Ci,
      });
    });

    it('should reject a duplicated document', async () => {
      const existing = buildCustomer();
      jest
        .spyOn(customerRepository, 'findByDocumentNumber')
        .mockResolvedValue(existing);

      await expect(
        customerService.create({
          name: 'Otro cliente',
          documentNumber: '41234567',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(customerRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a customer and normalize a new document', async () => {
      const customer = buildCustomer();
      const updated = buildCustomer({ name: 'Juan Pérez actualizado' });
      jest.spyOn(customerRepository, 'get').mockResolvedValue(customer);
      jest
        .spyOn(customerRepository, 'findByDocumentNumber')
        .mockResolvedValue(null);
      jest.spyOn(customerRepository, 'update').mockResolvedValue(updated);

      const response = await customerService.update('customer-id', {
        name: ' Juan Pérez actualizado ',
        documentNumber: '4.123.456-7',
        documentType: CustomerDocumentTypeEnum.Rut,
      });

      expect(response).toBe(updated);
      expect(customerRepository.findByDocumentNumber).toHaveBeenCalledWith(
        '41234567',
        'customer-id',
      );
      expect(customerRepository.update).toHaveBeenCalledWith(customer, {
        name: 'Juan Pérez actualizado',
        documentNumber: '41234567',
        documentType: CustomerDocumentTypeEnum.Rut,
      });
    });

    it('should allow clearing the document', async () => {
      const customer = buildCustomer();
      jest.spyOn(customerRepository, 'get').mockResolvedValue(customer);
      jest
        .spyOn(customerRepository, 'update')
        .mockResolvedValue(buildCustomer({ documentNumber: null }));

      await customerService.update('customer-id', { documentNumber: null });

      expect(customerRepository.findByDocumentNumber).not.toHaveBeenCalled();
      expect(customerRepository.update).toHaveBeenCalledWith(customer, {
        name: 'Juan Pérez',
        documentNumber: null,
        documentType: CustomerDocumentTypeEnum.Ci,
      });
    });

    it('should reject a document used by another customer', async () => {
      const customer = buildCustomer();
      const existing = buildCustomer({ id: 'other-customer' });
      jest.spyOn(customerRepository, 'get').mockResolvedValue(customer);
      jest
        .spyOn(customerRepository, 'findByDocumentNumber')
        .mockResolvedValue(existing);

      await expect(
        customerService.update('customer-id', {
          documentNumber: '39876542',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(customerRepository.update).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should soft delete a customer', async () => {
      const customer = buildCustomer();
      jest.spyOn(customerRepository, 'get').mockResolvedValue(customer);
      jest.spyOn(customerRepository, 'softRemove').mockResolvedValue(customer);

      await expect(customerService.delete('customer-id')).resolves.toBe(
        customer,
      );
      expect(customerRepository.softRemove).toHaveBeenCalledWith(customer);
    });

    it('should return NotFoundException when deleting a missing customer', async () => {
      jest.spyOn(customerRepository, 'get').mockResolvedValue(null);

      await expect(customerService.delete('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
