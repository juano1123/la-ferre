# Feature modules

Each `src/models/<name>/` follows the same layout:

```
<name>.module.ts
<name>.controller.ts
<name>.service.ts
<name>.repository.ts     # extends PostgresGenericRepository<T, CreateDto, UpdateDto, Relations>
<name>.service.spec.ts
dtos/
  create-<name>.dto.ts
  update-<name>.dto.ts    # hand-written, NOT PartialType(CreateDto)
  <name>.dto.ts           # response shape, @Exclude()/@ApiHideProperty() for secrets
  <name>s.dto.ts          # list wrapper { items, count } — plural, no hyphen
```

## Adding a new module

1. Create the folder/files above.
2. Add the entity to `src/entities/<name>.entity.ts`, extending `BaseEntity`.
3. Repository extends `PostgresGenericRepository` (`src/database/postgres/generic-repository.abstract.ts`) — see below for what it gives you.
4. Add `src/common/guards/permission.guard/permissions/permission-manager-<name>.ts` and spread it into `permissions/index.ts` — RBAC does nothing for the module until this exists.
5. Add any new strings to both `src/i18n/en/index.json` and `src/i18n/es/index.json`; inject `I18nService<I18nTranslations>` in the service and call `.translate('index.X.Y', {args})` instead of hardcoding messages.
6. Controller: `@ApiTags`, `@ApiBearerAuth`, class-level `@ApiResponse` 400/401/403/404 boilerplate (copy from `user.controller.ts`), full `@ApiOperation/@ApiBody/@ApiParam/@ApiQuery/@ApiResponse` per endpoint.
7. Register the module in `app.module.ts`.

## Generic repository

`PostgresGenericRepository<T, CreateDto, UpdateDto, Relations>` gives every model repository, for free:

- `get(id, relations?)` / `getBy(columnName, value, relations?)` — exact-match lookups (case-sensitive).
- `getAll(findDto, relations?, orderBy?)` — `findDto` is `{ currentPage, pageSize, search, searchFields, conditions }`: `search` is matched **case-insensitively** (`ILike`) across all `searchFields` (OR'd together), then AND'd with `conditions` (exact match, case-sensitive). Pagination is `skip = currentPage * pageSize`.
- `create(dto)` / `update(entity, dto)` — `update` does `Object.assign(entity, dto)` then saves; it does not merge nested relations.
- `delete(id)` — **hard delete**, bypasses the `deletedAt` soft-delete column on `BaseEntity`. Use `softDelete(id)` / `softRemove(entity)` unless a permanent delete is actually intended.
- `relations` is a flat array of dot-notation strings (e.g. `['role.permissions']`) — the base class parses this into the nested `FindOptionsRelations` object TypeORM expects, so pass dot-paths, not nested objects.

Override a method on the module's own repository only when this generic behavior doesn't fit; don't reimplement pagination/search/relations parsing.
