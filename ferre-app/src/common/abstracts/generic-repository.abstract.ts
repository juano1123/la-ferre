import { Elements } from '../dtos/elements.output';
import { FindDto } from '../dtos/find.dto';

export interface IGenericRepository<T, TCreateDto, TUpdateDto, IRelations> {
  getAll(input: FindDto, relations: IRelations): Promise<Elements<T>>;

  get(id: string, relations: IRelations): Promise<T>;

  create(item: TCreateDto): Promise<T>;

  update(element: T, item: TUpdateDto): Promise<T>;

  delete(id: string): Promise<void>;

  softDelete(id: string): Promise<void>;
}
