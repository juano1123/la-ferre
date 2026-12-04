import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base/base.entity';

@Entity()
export class RefreshToken extends BaseEntity {
  @Column({ type: 'varchar', length: 300, unique: true })
  value: string;

  @Column({ type: 'varchar', length: 300, unique: true })
  userId: string;
}
