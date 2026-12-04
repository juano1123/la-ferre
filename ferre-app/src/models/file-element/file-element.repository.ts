import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostgresGenericRepository } from '../../database/postgres/generic-repository.abstract';
import { FileElement } from '../../entities/file-element.entity';
import { CreateFileElementDto } from './dtos/create-file-element.dto';

export type FileElementRelations = [];
@Injectable()
export class FileElementRepository extends PostgresGenericRepository<
  FileElement,
  CreateFileElementDto,
  null,
  FileElementRelations
> {
  constructor(
    @InjectRepository(FileElement)
    private readonly model: Repository<FileElement>,
  ) {
    super(model);
  }
}
