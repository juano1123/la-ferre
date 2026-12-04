---
name: create-migration
description: Generate a new TypeORM migration for this repo by running the project's migration:generate script, which builds the project and diffs the compiled entities against the live database. Use whenever a database schema change (new/changed entity, column, index) needs a migration — never hand-write a migration file in this repo.
allowed-tools: Bash, Read, Glob
---

# Create Migration

This repo's migrations are always **generated**, never hand-written. `pnpm migration:generate <name>` (see `src/config/database/migration-tool.ts`) runs `pnpm build && pnpm typeorm migration:generate -d ./dist/config/database/data.source.js src/database/migrations/<name>` — it diffs the compiled entities in `src/entities/` against the actual schema of the running Postgres database (`ferre-app-database`, via `docker-compose`) and writes the diff as a migration file.

## Steps

1. **Confirm the entity change is already made and saved.** This command diffs against entity files on disk — if you haven't added/changed a column or entity yet, do that first (see `src/entities/`).
2. **Confirm the local Postgres is up and migrated to the current state** (`docker-compose up -d ferre-app-database`). If the DB is out of sync with previously-generated migrations, the diff will be wrong.
3. **Pick a name** in PascalCase-ish descriptive form matching the existing migration (e.g. `AddPhoneNumberToUser`, `CreateOrderTable`) if the user hasn't given one.
4. **Run it**:
   ```bash
   pnpm migration:generate <Name>
   ```
   Do not write a migration file by hand with Write/Edit — always go through this command.
5. **Show the generated file** under `src/database/migrations/` (it's timestamp-prefixed, e.g. `<timestamp>-<Name>.ts`) and read it back to the user before considering the task done — TypeORM's diff can include unrelated changes if the DB and entities had already drifted; a migration generating unexpected drops/alters is a sign to stop and investigate rather than proceed.
6. **Remind**: running `pnpm migration:run` applies it (also builds first); the migration only takes effect after that.
