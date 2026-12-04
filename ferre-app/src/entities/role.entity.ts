import { Column, Entity, OneToMany } from 'typeorm';
import { RoleEnum } from '../models/role/role.enum';
import { BaseEntity } from './base/base.entity';
import { Permission } from './permission.entity';

@Entity()
export class Role extends BaseEntity {
  @Column({ type: 'varchar', length: 300, unique: true, enum: RoleEnum })
  name: RoleEnum;

  @OneToMany(() => Permission, (permission) => permission.role, {
    cascade: true,
  })
  permissions: Permission[];
}
