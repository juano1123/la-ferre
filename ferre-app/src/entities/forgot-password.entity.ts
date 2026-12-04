import { Column, CreateDateColumn, Entity } from 'typeorm';
import { BaseEntity } from './base/base.entity';

@Entity()
export class ForgotPassword extends BaseEntity {
  @Column({ type: 'varchar', length: 300 })
  email: string;

  @Column({ type: 'varchar', length: 300 })
  code: string;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => `CURRENT_TIMESTAMP + INTERVAL '1 hour'`,
  })
  expirationDate: Date;
}
