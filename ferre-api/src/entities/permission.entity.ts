import { Column, Entity, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from './base/base.entity';
import { Role } from './role.entity';

@Entity()
@Unique(['name', 'roleId'])
export class Permission extends BaseEntity {
  @Column({ type: 'varchar', length: 300 })
  name: string;

  @Column({ type: 'uuid' })
  roleId: string;

  @ManyToOne(() => Role, (role) => role.permissions, {
    orphanedRowAction: 'delete',
    onDelete: 'CASCADE',
  })
  role?: Role;
}
