import { Column, Entity } from 'typeorm';
import { FileElementTypeEnum } from '../models/file-element/file-element-type.enum';
import { BaseEntity } from './base/base.entity';

@Entity()
export class FileElement extends BaseEntity {
  @Column({ type: 'varchar', length: 300 })
  name: string;

  @Column({ type: 'varchar', length: 300 })
  url: string;

  @Column({ type: 'varchar', length: 300, unique: true })
  storageKey: string;

  @Column({ type: 'varchar', length: 300, enum: FileElementTypeEnum })
  type: FileElementTypeEnum;
}
