import { Column, Entity, Index, OneToMany } from 'typeorm';
import { CustomerDocumentTypeEnum } from '../models/customer/customer-document-type.enum';
import { BaseEntity } from './base/base.entity';
import { StockMovement } from './stock-movement.entity';

@Entity()
@Index('UQ_customer_document_number_active', ['documentNumber'], {
  unique: true,
  where: '"documentNumber" IS NOT NULL AND "deletedAt" IS NULL',
})
export class Customer extends BaseEntity {
  @Column({ type: 'varchar', length: 300 })
  name: string;

  @Column({
    type: 'varchar',
    length: 10,
    enum: CustomerDocumentTypeEnum,
    default: CustomerDocumentTypeEnum.Ci,
  })
  documentType: CustomerDocumentTypeEnum;

  @Column({ type: 'varchar', length: 50, nullable: true })
  documentNumber?: string;

  @Column({ type: 'varchar', length: 254, nullable: true })
  email?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  address?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city?: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes?: string;

  @OneToMany(() => StockMovement, (stockMovement) => stockMovement.customer)
  stockMovements?: StockMovement[];
}
