# Ferre

Monorepo de **Ferre**, el sistema de gestión para ferreterías. Contiene la API y la aplicación web en un único pnpm workspace, compartiendo un solo lockfile y comandos desde la raíz.

```
ferre/
├── ferre-app/     # API REST (NestJS + TypeORM + PostgreSQL)
├── ferre-web/     # Aplicación web (Next.js + Redux Toolkit + Tailwind)
├── package.json   # scripts y configuración compartida
└── pnpm-workspace.yaml
```

## Stack

| Proyecto     | Stack                                                                 |
| ------------ | --------------------------------------------------------------------- |
| `ferre-app`  | NestJS 11, TypeORM, PostgreSQL 16, JWT, S3, i18n, Winston           |
| `ferre-web`  | Next.js 14, React 18, Redux Toolkit / RTK Query, Tailwind, Storybook |

## Requisitos

- Node.js **20+**
- pnpm **11.6** (`corepack enable` lo activa automáticamente según `packageManager`)
- Docker Desktop (PostgreSQL local)

## Inicio rápido

```bash
# 1. Activar la versión de pnpm y instalar todas las dependencias
corepack enable
pnpm install

# 2. Configurar variables de entorno del backend
cp ferre-app/.env.example ferre-app/.env
# editar ferre-app/.env con los valores locales

# 3. Levantar PostgreSQL
pnpm --dir ferre-app exec docker compose up -d

# 4. Ejecutar migraciones y datos de ejemplo
pnpm --dir ferre-app migration:run
pnpm --dir ferre-app db:seed

# 5. Iniciar backend y frontend (en dos terminales)
pnpm dev:app
pnpm dev:web
```

| Servicio         | URL                        |
| ---------------- | -------------------------- |
| Web (Next.js)    | http://localhost:3001      |
| API (NestJS)     | http://localhost:3000      |
| PostgreSQL       | `localhost:5555`           |
| Storybook        | http://localhost:6006      |

> El frontend se inicia en el puerto **3001** desde la raíz para no chocar con la API en el 3000. Si corrés `pnpm dev` dentro de `ferre-web`, Next usa el 3000 por defecto.

## Scripts de la raíz

| Comando              | Descripción                                      |
| -------------------- | ------------------------------------------------ |
| `pnpm dev`           | Inicia API y web en paralelo                     |
| `pnpm dev:app`       | Inicia la API en modo watch                      |
| `pnpm dev:web`       | Inicia la web en el puerto 3001                  |
| `pnpm build`         | Compila ambos proyectos                          |
| `pnpm build:app`     | Compila la API                                   |
| `pnpm build:web`     | Compila la web                                   |
| `pnpm lint`          | Ejecuta ESLint en ambos proyectos                |
| `pnpm test`          | Ejecuta los tests de ambos proyectos             |
| `pnpm install:all`   | Instala dependencias de todo el workspace        |

También podés ejecutar cualquier script de un proyecto sin cambiar de carpeta:

```bash
pnpm --dir ferre-app <script>
pnpm --dir ferre-web <script>
```

## Variables de entorno

- **Backend:** `ferre-app/.env` (ver `ferre-app/.env.example`). Incluye puerto, conexión a PostgreSQL, JWT y credenciales de AWS S3.
- **Frontend:** `ferre-web/.env.development` y `ferre-web/.env.production` (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_TODOS_API_URL`).

Cada proyecto conserva su documentación detallada en `ferre-app/README.md` y `ferre-web/README.md`.

## Dependencias

- El lockfile único del workspace es `pnpm-lock.yaml` (raíz). Los `pnpm-lock.yaml` dentro de cada proyecto quedaron de antes de unificarlos y **pnpm los ignora**; se pueden borrar.
- Las `overrides` de seguridad que tenía `ferre-app` se movieron a `pnpm-workspace.yaml`.
- Para agregar una dependencia a un proyecto:

```bash
pnpm --filter ferre-app add <paquete>
pnpm --filter ferre-web add <paquete>
```

## Git

Cada proyecto mantiene su propio repositorio y remoto:

```
ferre/
├── ferre-app/.git  → github.com/juano1123/ferre-app
└── ferre-web/.git  → github.com/juano1123/ferre-web
```

Por eso los archivos de la raíz (`package.json`, `pnpm-workspace.yaml`, `README.md`, `pnpm-lock.yaml`) **no pertenecen a ninguno de los dos repos**. Si querés un único repositorio (como `reservations-workspace`), hay que consolidar la historia con `git subtree` o crear un repo nuevo en la raíz; mientras tanto, cada proyecto se commitea y pushea por separado desde su carpeta.
