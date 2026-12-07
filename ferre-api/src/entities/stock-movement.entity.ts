import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { StockMovementTypeEnum } from '../models/stock-movement/stock-movement-type.enum';
import { numericTransformer } from '../common/transformers/numeric.transformer';
import { Article } from './article.entity';
import { BaseEntity } from './base/base.entity';
import { Customer } from './customer.entity';

@Entity()
@Index(['articleId', 'createdAt'])
export class StockMovement extends BaseEntity {
  @Column({ type: 'uuid' })
  articleId: string;

  @ManyToOne(() => Article, (article) => article.stockMovements, {
    onDelete: 'RESTRICT',
  })
  article?: Article;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  customerId?: string;

  @ManyToOne(() => Customer, (customer) => customer.stockMovements, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  customer?: Customer;

  @Column({ type: 'varchar', length: 20, enum: StockMovementTypeEnum })
  type: StockMovementTypeEnum;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 3,
    transformer: numericTransformer,
  })
  quantity: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 3,
    transformer: numericTransformer,
  })
  previousStock: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 3,
    transformer: numericTransformer,
  })
  resultingStock: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  reason?: string;
}
