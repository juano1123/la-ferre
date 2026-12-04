# Ferre API

Ferre API backend (Postgres + TypeORM + JWT/RBAC auth). The conventions below are the standard for this repository.

## Commands

| Command                                                 | Description                                             |
| ------------------------------------------------------- | ------------------------------------------------------- |
| `pnpm start:dev`                                        | Dev server, watch mode                                  |
| `pnpm lint`                                             | ESLint `--fix --max-warnings=0` (zero warnings allowed) |
| `pnpm test`                                             | Unit tests (Jest)                                       |
| `pnpm test:e2e`                                         | E2E tests                                               |
| `pnpm migration:generate <name>` / `pnpm migration:run` | Build first — see Gotchas                               |

Full script list: `package.json`.

## Architecture

```
src/
  models/<name>/           # feature modules: module/controller/service/repository/dtos/spec.
                           # See src/models/CLAUDE.md for the scaffolding recipe.
  auth/                    # top-level, NOT under models/ (special-cased)
  entities/                # ALL TypeORM entities, centralized — never colocate inside models/<name>/
  common/
    guards/permission.guard/permissions/   # RBAC permission strings, one file per model
    filters/http-exception.filter.ts        # global error shape: { statusCode, timestamp, message }
    decorators/serialize.interceptor.ts     # @Serialize(Dto) — per-route response shaping
  config/, database/       # TypeORM datasource, migrations, seeds
  i18n/{en,es}/            # all user-facing/error strings — never hardcode a message
  app.module.ts            # global providers + guard stack wiring
  main.ts                  # bootstrap: dotenv, Swagger, helmet, filters, interceptors
```

## Code Style

- `models/` is the feature-module root (`src/models/<name>/`), not `src/<name>/` — `auth` is the one deliberate exception.
- Validation is class-validator decorators directly on DTOs, plus `@Transform` (class-transformer) for coercions. Global `ValidationPipe({ whitelist: true })` — no `forbidNonWhitelisted`, no global `transform: true`.
- `tsconfig.json` has `strictNullChecks: false` and `noImplicitAny: false`, and ESLint disables `no-explicit-any` / explicit-return-type rules — this is deliberate, not strict-mode TS.
- `@Serialize(Dto)` (custom interceptor) shapes almost every controller method's response — distinct from the global `ClassSerializerInterceptor` in `main.ts`, which only handles `@Exclude()`. Both exist; use `@Serialize` per-route.

## Auth & Permissions

- Guard order in `app.module.ts` matters: `JwtAuthGuard` → `PermissionGuard` → `ThrottlerGuard` (all three as `APP_GUARD`).
- `@Public()` (`IS_PUBLIC_KEY` metadata) bypasses both `JwtAuthGuard` and `PermissionGuard` — each guard checks it independently.
- RBAC is `@Permission(PermissionManager.X.Action)` + `PermissionGuard`, checking `role.permissions`. Permission strings are a manually maintained registry (`common/guards/permission.guard/permissions/permission-manager-<model>.ts`, spread into one index) — there's no auto-discovery, a module with no entry silently has broken authorization.

## Testing

- Unit tests colocated as `<name>.service.spec.ts` next to the service. Convention: manual `Partial<Repository>` mocks via `jest.fn()`, including mocking `I18nService.translate`.
- E2E tests live under `test/*.e2e-spec.ts`, separate Jest config (`test/jest-e2e.json`, `rootDir: .`), run via `pnpm test:e2e`. Coverage there is currently minimal (root `/` route only) — don't assume a module already has e2e coverage.

## Gotchas

- Migrations and `migration:run` operate on the **compiled** datasource (`dist/config/database/data.source.js`) — always `pnpm build` first (the pnpm scripts already do this).
- Two logging paths coexist: Winston (global bootstrap/filter logging) and `AppLogger`/`LoggerConfig` (a DI wrapper imported ad hoc into feature modules). Check which one a file already uses before adding logging.
- Husky **enforces branch naming**: `^(feature|bugfix|improvement|prerelease|release|hotfix)/[a-zA-Z0-9._-]+$`, and commitlint restricts commit types to `ci|chore|docs|feat|fix|perf|refactor|revert|style|test` — non-conforming branch/commit is rejected.
- `pre-push` runs `pnpm test` then `pnpm build` — a push can fail on either even if the commit succeeded.
- To inspect the local dev DB, use `psql` if it is installed locally (`psql "postgresql://$POSTGRES_USER:$POSTGRES_PASSWORD@$POSTGRES_HOST:$POSTGRES_PORT/$POSTGRES_DB"`) or run it inside Docker: `docker exec -it ferre-api-database psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"` (values come from `.env`). Local dev database only — never point this at a deployed environment.
