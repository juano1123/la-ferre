import { Column, Entity, Index, ManyToOne, OneToMany } from 'typeorm';
import { UnitOfMeasureEnum } from '../models/article/unit-of-measure.enum';
import { numericTransformer } from '../common/transformers/numeric.transformer';
import { BaseEntity } from './base/base.entity';
import { Category } from './category.entity';
import { StockMovement } from './stock-movement.entity';

@Entity()
export class Article extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  sku: string;

  @Column({ type: 'varchar', length: 300 })
  name: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  description?: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  categoryId?: string;

  @ManyToOne(() => Category, (category) => category.articles, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  category?: Category;

  @Column({ type: 'varchar', length: 50, enum: UnitOfMeasureEnum })
  unitOfMeasure: UnitOfMeasureEnum;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    transformer: numericTransformer,
  })
  costPrice: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    transformer: numericTransformer,
  })
  salePrice: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 3,
    default: 0,
    transformer: numericTransformer,
  })
  minStock: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 3,
    default: 0,
    transformer: numericTransformer,
  })
  currentStock: number;

  @OneToMany(() => StockMovement, (stockMovement) => stockMovement.article)
  stockMovements?: StockMovement[];
}
