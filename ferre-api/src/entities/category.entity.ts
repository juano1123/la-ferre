import { Column, Entity, Index, ManyToOne, OneToMany, Unique } from 'typeorm';
import { Article } from './article.entity';
import { BaseEntity } from './base/base.entity';

@Entity()
@Unique(['name', 'parentId'])
export class Category extends BaseEntity {
  @Column({ type: 'varchar', length: 300 })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description?: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  parentId?: string;

  @ManyToOne(() => Category, (category) => category.children, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  parent?: Category;

  @OneToMany(() => Category, (category) => category.parent)
  children?: Category[];

  @OneToMany(() => Article, (article) => article.category)
  articles?: Article[];
}
