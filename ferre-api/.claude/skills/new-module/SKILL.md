---
name: new-module
description: Scaffold a new src/models/<name>/ feature module in this NestJS seed (entity, dtos, repository, service, controller, module, unit test), following the exact layered pattern used by the existing `user` module, plus the permission-manager and i18n registration steps required for RBAC and error messages to actually work. Use whenever a new resource/feature is being added to this repo.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# New Module

`src/models/user/*` is the reference implementation — mirror it field-for-field for the new resource. The steps below cover what ISN'T obvious just from reading that module: the registration steps that fail silently if skipped, and the conventions that look like a choice but aren't.

## Step 0 — Gather inputs

Before writing anything, make sure you have:

- **Resource name**, singular (e.g. `Product`). Derive `{{Name}}`/`{{name}}` (Pascal/camel case), `{{kebab}}` (kebab-case, for filenames/route — e.g. `file-element` style for multi-word), `{{Names}}`/`{{names}}` (plural, for the list DTO), `{{NAME}}` (upper-snake, for i18n keys).
- **Fields** — name + TS type + required/optional, for the entity/DTOs.
- **Relations** — any `@ManyToOne`/`@OneToMany` to another entity, and whether required at creation.

Ask rather than guess if any of this is missing.

## Step 1 — Read the reference module

Read all of `src/models/user/` (`user.module.ts`, `user.controller.ts`, `user.service.ts`, `user.repository.ts`, `user.service.spec.ts`, `dtos/*.ts`) before writing anything. That's the exact shape to match: decorator ordering, the four-DTO split, the class-level Swagger error boilerplate, constructor injection style, the spec's fixture-and-manual-mock pattern. Don't simplify or invent a different structure.

## Step 2 — Create the files

In this order, substituting `{{Name}}`/`{{name}}`/`{{kebab}}` throughout:

1. `src/entities/{{kebab}}.entity.ts` — extends `BaseEntity`; one `@Column` per field; for a relation, a raw FK column plus `@ManyToOne` (mirror `user.entity.ts`'s `roleId` + `role`). Never colocate this in `src/models/` — entities are always centralized.
2. `src/models/{{kebab}}/dtos/`: `create-{{kebab}}.dto.ts`; `update-{{kebab}}.dto.ts` (same fields made optional, **hand-written duplicate**, not `PartialType(CreateDto)`); `{{kebab}}.dto.ts` (response shape — `@Exclude()`/`@ApiHideProperty()` on anything sensitive/internal); `{{kebab}}s.dto.ts` (plural, no hyphen, `{ items, count }`).
3. `{{kebab}}.repository.ts` — extends `PostgresGenericRepository<{{Name}}, Create{{Name}}Dto, Update{{Name}}Dto, Relations>`. Add custom methods only when the generic `get`/`getBy`/`getAll` don't fit — see `src/models/CLAUDE.md`'s "Generic repository" section for what's already provided (case-sensitivity rules, hard delete vs. `softDelete`, relations dot-notation).
4. `{{kebab}}.service.ts` — inject the repository and `I18nService<I18nTranslations>`; not-found errors go through `i18nService.translate('index.{{NAME}}.NOT_FOUND', { args: { id } })`, never a hardcoded string.
5. `{{kebab}}.controller.ts` — full CRUD; class-level 400/401/403/404 `@ApiResponse`; `@Serialize(Dto)` + `@Permission(PermissionManager.{{Name}}.X)` on every route (register the permissions in Step 3 first); `@Public()` only where the pattern actually calls for an open route.
6. `{{kebab}}.module.ts` — `TypeOrmModule.forFeature([{{Name}}])` + `LoggerConfig` in imports, service+repository as providers, controller, service exported.
7. `{{kebab}}.service.spec.ts` — same shape as `user.service.spec.ts`: fixtures at top of file, manual `Partial<Repository>` mocks via `jest.fn()`, `I18nService.translate` mocked, one `describe` per method, explicit `rejects.toThrow(NotFoundException)` for the not-found path.

## Step 3 — Registration (silent failure if skipped)

- `src/common/guards/permission.guard/permissions/permission-manager-{{kebab}}.ts` (`Create`/`Update`/`Delete`/`Get`, following `permission-manager-user.ts`) — then spread it into `permissions/index.ts`. **Not optional**: without this, `@Permission(...)` on the new controller authorizes no one.
- A `{{NAME}}: { NOT_FOUND: "..." }` block in **both** `src/i18n/en/index.json` and `src/i18n/es/index.json` — never just one.
- `{{Name}}Module` added to `app.module.ts`'s `imports`.

## Step 4 — Wrap up

Run `pnpm test` on the new files. Then re-read `app.module.ts`, `permissions/index.ts`, and both i18n files to confirm the registrations actually landed — a module that compiles but was never registered, or a permission file that was created but never spread into the index, fails silently at runtime, not at build time.
