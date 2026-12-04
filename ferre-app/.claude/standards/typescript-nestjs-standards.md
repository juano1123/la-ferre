# TypeScript / NestJS Code Review Standards

Deeper, review-actionable companion to the root `CLAUDE.md` . This file exists so detailed rules don't bloat `CLAUDE.md`.

Rules below are split into **enforced conventions** and **general best practices**.

## Deliberate repo choices — do NOT flag these as violations

- `strictNullChecks: false`, `noImplicitAny: false` in `tsconfig.json`, with matching ESLint rule disables. Documented as deliberate in `CLAUDE.md`. Still: flag new `any` used for domain/business-logic types where a concrete type is easy to express — prefer `unknown` + narrowing for genuinely dynamic input (webhook payloads, `JSON.parse` results).
- Global `ValidationPipe({ whitelist: true })` only — no `forbidNonWhitelisted`, no global `transform: true`. `forbidNonWhitelisted` (reject unknown fields) is arguably stricter than silent-strip against mass assignment, and worth a one-time revisit — but it's this repo's stated convention, not a bug. Don't flag individual PRs for it. Do flag any endpoint accepting role/permission-adjacent fields that skips DTO validation entirely.

## Module Structure

- One folder per feature under `src/models/<name>/`, never `src/<name>/`. Files: `<name>.module.ts`, `.controller.ts`, `.service.ts`, `.repository.ts`, `.service.spec.ts`, `dtos/`.
- Entities live only in `src/entities/`, extending `BaseEntity` (`id`, `createdAt`, `updatedAt`, `deletedAt`). Never define `@Entity()` inside `models/`.
- Repository extends `PostgresGenericRepository<T, CreateDto, UpdateDto, Relations>`; only add methods the generic doesn't cover. Don't hand-roll pagination/search/relations parsing.
- Module wires exactly: `TypeOrmModule.forFeature([Entity])`, `LoggerConfig`, cross-module imports, `providers: [Service, Repository]`, `exports: [Service]` (repository not exported).
- Enforce controller → service → repository. Never controller → repository directly, never business logic (conditionals branching on domain rules, direct entity manipulation) inside a controller.
- Constructor-inject all dependencies. Avoid manual instantiation or injecting a raw `Repository<Entity>` into a controller.
- Flag "god services" — injecting 5+ unrelated repositories/services, or a single service exceeding ~300 lines with multiple unrelated responsibilities.
- Circular module dependencies patched with `forwardRef` are a smell, not a pattern — prefer event-based decoupling (`EventEmitter2`) or extracting a shared module.

## DTOs & Validation

- `create-<name>.dto.ts`: full class-validator decorators + `@ApiProperty` on every field (Swagger docs are mandatory).
- `update-<name>.dto.ts` is hand-written, not `PartialType(CreateDto)` — every field individually `@IsOptional()`, `@ApiProperty` not required. This asymmetry (present on create, absent on update) is the actual convention here, not an oversight.
- String inputs get `@Transform(({ value }) => value?.trim())` alongside `@IsNotEmpty()`/`@IsString()`. A new string field missing `@Transform` is a gap to flag.
- Response DTOs hide secrets with paired `@ApiHideProperty()` + `@Exclude()` (e.g. `password`, `deletedAt`). Flag any sensitive field missing both.
- List DTOs are exactly `{ items: <Name>Dto[], count: number }`, with `@Type(() => <Name>Dto)` on `items`.
- Never reuse a full entity as a request DTO — always a distinct class with only client-writable fields (closes mass-assignment paths).
- Don't coerce types manually (`parseInt`, etc.) inside controllers/services — coercion belongs at the DTO boundary via `@Transform`.

## Error Handling & i18n

- Never hardcode a user-facing string. Every thrown message goes through `this.i18nService.translate('index.SECTION.KEY', { args })`, with keys added to *both* `src/i18n/en/index.json` and `src/i18n/es/index.json`.
- Global error shape is fixed by `HttpExceptionFilter` (`@Catch(HttpException)`): `{ statusCode, timestamp, message }`, logged via Winston before responding. Only `HttpException` subclasses are caught this way — new code must not hand-roll ad hoc error JSON in a controller.
- Standard exceptions: `NotFoundException` for missing entity lookups, `BadRequestException` for validation conflicts (e.g. duplicate email).
- No empty `catch {}` blocks. Every catch must rethrow (with an i18n message), log via the established logger, or return an explicit typed error result.
- Always attach `.catch()`/`try-catch` around async calls in non-awaited contexts (event handlers, `.then()` chains, fire-and-forget calls) — unhandled promise rejections crash the process.

## Permissions / RBAC & Security

- Every protected endpoint needs `@Permission(PermissionManager.<Model>.<Action>)`; `@Public()` routes skip it explicitly.
- A module has zero enforcement until `permission-manager-<name>.ts` exists and is spread into `permissions/index.ts` — check any new controller against this file. A missing entry is a silent authorization hole, not a compile error.
- Flag permission strings declared in the registry but never applied to any route, and — more importantly — any route with neither `@Permission(...)` nor `@Public()`.
- `PermissionGuard` fetches `role.permissions` fresh per-request and does a flat `.some(p => p.name === required)` — no caching, no wildcard/hierarchy logic. Don't assume nested/implied permissions work.
- Guard order matters for correctness: `JwtAuthGuard` → `PermissionGuard` → `ThrottlerGuard`. Auth must run before authorization, since role checks read `request.user` populated by the auth guard.
- Use TypeORM parameterized queries (`where: {}` or `.where('col = :val', { val })`) — never string-interpolate user input into `QueryBuilder.where()` or raw SQL.
- Baseline: Helmet, strict CORS, `ThrottlerGuard` rate limiting, with stricter limits specifically on auth/login endpoints (brute-force mitigation). Never log full request bodies containing credentials/tokens.

## Serialization

- `@Serialize(<Name>Dto)` on every controller method that returns data — distinct from the global `ClassSerializerInterceptor` in `main.ts`, which only handles `@Exclude()`. A controller method returning an entity/DTO without `@Serialize` is a gap (risk of leaking fields like `password`).
- Nested/related DTOs need `@Type(() => RelatedDto)` or class-transformer won't recurse into them.

## Entities

- All extend `BaseEntity`; soft-delete via `@DeleteDateColumn()` is standard. Repository `delete()` is a hard delete bypassing it — new code should call `softDelete`/`softRemove` unless permanence is explicitly intended.
- Relations are plain TypeORM (`@ManyToOne`), with the FK column declared explicitly alongside the relation.
- Watch for N+1 queries: looping over entities and awaiting a relation/query per iteration instead of `relations`/`leftJoinAndSelect`/batched loading.

## Testing

- Manual `Partial<Repository/Service>` mocks with `jest.fn()`, no auto-mocking library. `I18nService` is mocked as `{ translate: jest.fn() }`.
- Standard suite shape per method: happy path + each thrown-exception branch as separate `it()`s, plus `jest.clearAllMocks()` in `afterEach`.
- Test both success and failure/edge paths, especially thrown exceptions and i18n error messages — not just the happy path.
- E2E coverage should include auth/guard behavior (401/403 paths) per module, not just a full CRUD flow — this repo's e2e coverage is currently minimal, don't assume it exists yet.
- Flag tests that mock every internal call so deeply the test only re-asserts implementation and proves no real behavior.

## Naming

- Files: `kebab-case.type.ts` (`create-user.dto.ts`, `permission-manager-user.ts`). Classes: `PascalCase` matching filename intent.
- List DTO plural with no hyphen before the `s` (`users.dto.ts` / `UsersDto`, not `user-list.dto.ts`).
- Permission strings are `"<Model>.<Action>"` PascalCase (`"User.Update"`), keyed by matching PascalCase object property.

## Sonar-style checks

Consider also these rules.

- **Cognitive complexity** — distinct from cyclomatic complexity: weights nested/boolean conditions the way a human reader actually experiences them (a nested `if` costs more than a sequential one). Flag any function a reader can't summarize in one pass — roughly Sonar's own default threshold of 15. This is a readability judgment call, not a line count.
- **Long parameter lists** — flag functions/constructors with more than ~4 parameters. Suggest grouping related parameters into a single options object or DTO instead.
- **Magic numbers** — flag numeric literals (other than `-1`, `0`, `1`, `2`) used inline in logic rather than assigned to a named constant/enum — e.g. `if (attempts > 5)` should be `if (attempts > MAX_LOGIN_ATTEMPTS)`. Doesn't apply to test fixtures or config default values that are self-evidently a magic number's context (e.g. HTTP status codes).
- **Nested ternaries** — flag a ternary operator nested inside another ternary's branch (`a ? b : c ? d : e`). Always suggest extracting to an `if/else` chain or a lookup structure instead.

## Common anti-patterns — quick checklist

- N+1 queries via unbatched relation loading.
- Unhandled promise rejections from fire-and-forget async calls.
- Magic strings for roles/permissions/status instead of enums or the permission-manager registry.
- God services with unrelated multi-domain responsibilities.
- `forwardRef` used to patch a circular dependency instead of refactoring it away.
- Entity classes used directly as request DTOs.
- Route with no `@Permission(...)` and no `@Public()`.
- New `any`-typed domain logic where a concrete type or `unknown` + narrowing would do.
- High cognitive complexity, long parameter lists, magic numbers, or nested ternaries (see Sonar-style checks above).
