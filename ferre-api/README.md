# Ferre API

Backend del sistema de gestión para ferreterías.

Ferre API nace sobre una base NestJS ya probada (autenticación, RBAC, repositorio genérico, migraciones, i18n, almacenamiento de archivos) con el objetivo de construir, de forma incremental y escalable, las funcionalidades que una ferretería necesita para operar: control de stock, búsqueda de artículos, balances y las funciones básicas del rubro.

El **MVP** se concentra en el catálogo de artículos, el control de stock, la búsqueda y los balances. El resto de las funcionalidades (ventas, compras, clientes, presupuestos, listas de precios, multi-depósito, facturación, etc.) se incorpora en etapas posteriores sobre la misma base.

## Descripción

El proyecto busca centralizar la operación diaria de una ferretería en una sola API:

- **Control de stock** de artículos, con entradas, salidas, ajustes y alertas.
- **Búsqueda de artículos** por nombre, código interno, código de barras, categoría y otros filtros.
- **Balances e informes** de stock, ventas y movimientos.
- **Funciones básicas del rubro**: ventas y caja, compras y proveedores, clientes, presupuestos, listas de precios y facturación.

La prioridad es que el sistema sea **escalable**: la base ya separa responsabilidades por módulos, centraliza entidades, estandariza respuestas y errores, y define convenciones claras para que cada funcionalidad nueva se agregue sin romper lo existente.

## Alcance y etapas

### MVP (primera versión)

- Base existente: autenticación, usuarios, roles/permisos y archivos.
- **Artículos**: catálogo con SKU, categoría, unidad de medida y precios.
- **Inventario y stock**: existencias, stock mínimo, movimientos de entrada/salida/ajuste y alertas.
- **Búsqueda de artículos**: por nombre, código interno, categoría y filtros combinados.
- **Balances e informes**: stock valorizado y movimientos.

### Siguientes etapas

- **Ventas y caja**: ventas, medios de pago y cierre de caja.
- **Compras y proveedores**: órdenes de compra, recepción de mercadería y cuentas con proveedores.
- **Clientes y cuenta corriente**.
- **Presupuestos**.
- **Listas de precios**.
- **Multi-depósito**: stock separado por sucursal o depósito.
- **Facturación e IVA**.
- **Códigos de barras** y lectores.
- **Auditoría**: trazabilidad de operaciones sensibles.

> El alcance del MVP es una propuesta inicial y puede ajustarse según las necesidades del negocio. Los ítems de “Siguientes etapas” no forman parte de la primera versión.

## Visión funcional

| Módulo                   | Descripción                                                                       | Etapa           | Estado     |
| ------------------------ | --------------------------------------------------------------------------------- | --------------- | ---------- |
| Autenticación y usuarios | Login, refresh token, recuperación de contraseña, CRUD de usuarios                | Base            | Disponible |
| Roles y permisos (RBAC)  | Roles `Admin`/`User` y permisos por acción sobre cada modelo                      | Base            | Disponible |
| Archivos                 | Subida, listado y borrado de archivos con almacenamiento en AWS S3                | Base            | Disponible |
| Artículos                | Catálogo de productos: SKU, categoría, unidad de medida y precios                 | MVP             | Disponible |
| Categorías               | Categorías jerárquicas con categoría padre e hijos                                | MVP             | Disponible |
| Inventario y stock       | Existencias, stock mínimo, movimientos (entrada/salida/ajuste) y alertas          | MVP             | Disponible |
| Búsqueda de artículos    | Búsqueda por nombre, SKU, descripción, categoría y filtros combinados             | MVP             | Disponible |
| Balances e informes      | Stock valorizado por artículo y por categoría, y listado de movimientos           | MVP             | Disponible |
| Ventas y caja            | Ventas, medios de pago y cierre de caja                                           | Siguiente etapa | Pendiente  |
| Compras y proveedores    | Órdenes de compra, recepción de mercadería y cuentas con proveedores              | Siguiente etapa | Pendiente  |
| Clientes                 | Registro de clientes y asociación a salidas de stock (cuenta corriente pendiente) | Siguiente etapa | Parcial    |
| Presupuestos             | Cotizaciones y presupuestos para clientes                                         | Siguiente etapa | Pendiente  |
| Listas de precios        | Precios diferenciados por lista o tipo de cliente                                 | Siguiente etapa | Pendiente  |
| Multi-depósito           | Stock separado por sucursal o depósito                                            | Siguiente etapa | Pendiente  |
| Facturación e IVA        | Comprobantes y cálculo de impuestos                                               | Siguiente etapa | Pendiente  |
| Códigos de barras        | Generación, lectura y búsqueda por código de barras                               | Siguiente etapa | Pendiente  |
| Auditoría                | Registro de operaciones sensibles y trazabilidad de cambios                       | Siguiente etapa | Pendiente  |

> Los módulos marcados como “Próximo” o “Pendiente” forman parte del roadmap y todavía no están implementados. La base actual entrega la infraestructura y las convenciones para construirlos.

## API del MVP

Todas las rutas requieren `Authorization: Bearer <accessToken>`. El rol `Admin` puede leer y escribir; el rol `User` solo puede leer catálogo, stock, balances y movimientos.

### Categorías

| Método   | Ruta             | Descripción                                                   |
| -------- | ---------------- | ------------------------------------------------------------- |
| `GET`    | `/category`      | Listado paginado con búsqueda por nombre o descripción        |
| `GET`    | `/category/tree` | Árbol completo de categorías                                  |
| `GET`    | `/category/:id`  | Detalle de una categoría                                      |
| `POST`   | `/category`      | Crear categoría (opcionalmente con `parentId`)                |
| `PATCH`  | `/category/:id`  | Actualizar categoría                                          |
| `DELETE` | `/category/:id`  | Borrado lógico; se rechaza si tiene subcategorías o artículos |

### Artículos

| Método   | Ruta                     | Descripción                                                                |
| -------- | ------------------------ | -------------------------------------------------------------------------- |
| `GET`    | `/article`               | Listado paginado con `search` (nombre, SKU o descripción) y `categoryId`   |
| `GET`    | `/article/low-stock`     | Artículos cuyo `currentStock` es menor o igual al `minStock`               |
| `GET`    | `/article/stock-balance` | Stock valorizado total y agrupado por categoría                            |
| `GET`    | `/article/:id`           | Detalle de un artículo                                                     |
| `POST`   | `/article`               | Crear artículo; el SKU se normaliza a mayúsculas y el stock inicial es `0` |
| `PATCH`  | `/article/:id`           | Actualizar artículo                                                        |
| `DELETE` | `/article/:id`           | Borrado lógico                                                             |

### Movimientos de stock

| Método | Ruta              | Descripción                                         |
| ------ | ----------------- | --------------------------------------------------- |
| `GET`  | `/stock-movement` | Listado paginado filtrable por `articleId` y `type` |
| `POST` | `/stock-movement` | Registrar `Entry`, `Exit` o `Adjustment`            |

### Clientes

| Método   | Ruta            | Descripción                                                                                                 |
| -------- | --------------- | ----------------------------------------------------------------------------------------------------------- |
| `GET`    | `/customer`     | Listado paginado con búsqueda por nombre, documento, email o teléfono                                       |
| `GET`    | `/customer/:id` | Ficha del cliente con estadísticas de sus salidas (cantidad, unidades, artículos distintos y última salida) |
| `POST`   | `/customer`     | Crear cliente; el documento es opcional y único entre los clientes activos                                  |
| `PATCH`  | `/customer/:id` | Actualizar cliente                                                                                          |
| `DELETE` | `/customer/:id` | Borrado lógico; conserva el historial de movimientos                                                        |

Las salidas de stock (`Exit`) aceptan un `customerId` opcional. El historial de un cliente se consulta con `GET /stock-movement?customerId=:id&type=Exit`.

Reglas del stock:

- Las cantidades se guardan con hasta 3 decimales; los precios, con 2.
- `Entry` suma stock, `Exit` resta y `Adjustment` aplica una cantidad positiva o negativa.
- Una salida o un ajuste negativo no pueden dejar el stock por debajo de cero.
- Los movimientos son inmutables: no se editan ni se borran; una corrección se registra como `Adjustment`.
- El stock actual se mantiene denormalizado en `Article.currentStock` y se actualiza de forma transaccional junto con cada movimiento.

## Stack

- **NestJS 11** + **TypeScript** (Node ≥ 20)
- **pnpm 11** como gestor de paquetes (vía Corepack)
- **PostgreSQL 16** + **TypeORM**
- **JWT** con Passport y **RBAC** por roles y permisos
- **class-validator** / **class-transformer** para validación de DTOs
- **Swagger** para documentación de la API
- **Helmet** y **rate limiting** para seguridad
- **Winston** para logging
- **nestjs-i18n** (inglés/español)
- **AWS S3** para almacenamiento de archivos
- **Docker / Docker Compose** para la base de datos local
- **Jest** para tests unitarios y e2e
- **Husky**, **lint-staged**, **commitlint**, **ESLint** y **Prettier** para calidad de código

## Estructura del proyecto

```
src/
  models/<nombre>/         # módulos de negocio: controller, service, repository, dtos y tests
  auth/                    # autenticación (excepción: no vive bajo models/)
  entities/                # todas las entidades TypeORM, centralizadas
  common/
    guards/                # JwtAuthGuard, PermissionGuard y registro de permisos
    filters/               # formato global de errores
    decorators/            # @Serialize para dar forma a las respuestas
    middlewares/           # logging de requests
  config/database/         # datasource, migraciones y seeds
  database/                # migraciones y seeds
  i18n/{en,es}/            # todos los textos y mensajes traducidos
  app.module.ts            # wiring global de módulos, guards y pipes
  main.ts                  # bootstrap: Swagger, helmet, filtros, interceptores
```

Buenas prácticas de la base:

- La lógica de negocio vive en `src/models/<nombre>/`.
- Las entidades se centralizan en `src/entities/`, nunca dentro del módulo.
- Los mensajes de usuario y de error se definen en `src/i18n/`; no se hardcodean.
- Los repositorios extienden `PostgresGenericRepository`, que ya resuelve paginación, búsqueda, relaciones y CRUD básico.
- Cada módulo nuevo requiere registrar sus permisos en `src/common/guards/permission.guard/permissions/`.

Más detalle en [`src/models/CLAUDE.md`](src/models/CLAUDE.md) y [`CLAUDE.md`](CLAUDE.md).

## Puesta en marcha

### Requisitos

- Docker y Docker Compose
- Git
- Node ≥ 20 y pnpm ≥ 11 (podés activar pnpm con `corepack enable`)

### Pasos

1. **Clonar el repositorio**

   ```bash
   git clone <repository-url>
   cd ferre-api
   ```

2. **Configurar variables de entorno**

   ```bash
   cp .env.example .env
   ```

   Completar los valores en `.env`.

3. **Levantar la base de datos**

   ```bash
   docker-compose up -d
   ```

4. **Instalar dependencias**

   ```bash
   corepack enable
   pnpm install
   ```

5. **Preparar la base de datos**

   ```bash
   pnpm migration:run
   pnpm db:seed
   ```

6. **Iniciar la aplicación**

   ```bash
   # Desarrollo (hot-reload)
   pnpm start:dev

   # Producción
   pnpm build
   pnpm start:prod
   ```

La API queda disponible en `http://localhost:${SERVER_PORT}` y la documentación Swagger en `http://localhost:${SERVER_PORT}/swagger`.

## Scripts disponibles

| Comando                            | Descripción                                         |
| ---------------------------------- | --------------------------------------------------- |
| `pnpm start:dev`                   | Servidor en modo desarrollo con hot-reload          |
| `pnpm build`                       | Compila la aplicación                               |
| `pnpm start:prod`                  | Ejecuta la build de producción                      |
| `pnpm test`                        | Tests unitarios                                     |
| `pnpm test:e2e`                    | Tests end-to-end                                    |
| `pnpm test:cov`                    | Tests con cobertura                                 |
| `pnpm lint`                        | ESLint con `--fix` (sin warnings permitidos)        |
| `pnpm format`                      | Formatea el código con Prettier                     |
| `pnpm migration:generate <nombre>` | Genera una migración a partir del diff de entidades |
| `pnpm migration:run`               | Compila y ejecuta las migraciones pendientes        |
| `pnpm db:seed`                     | Ejecuta los seeds de la base                        |

## Convenciones de desarrollo

- **Ramas**: `feature/`, `bugfix/`, `improvement/`, `prerelease/`, `release/` o `hotfix/` seguido de un nombre válido.
- **Commits**: Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`, etc.).
- **Tests**: unitarios junto al servicio (`<nombre>.service.spec.ts`); e2e en `test/`.
- **Migraciones**: se generan y ejecutan sobre el datasource compilado, por eso los scripts ya incluyen el build.
- **Pre-push**: corre `pnpm test` y `pnpm build`; un push puede fallar si alguno no pasa.

## Escalabilidad

La base está pensada para crecer por módulos:

- **Modularidad**: cada funcionalidad es un módulo independiente con controller, service, repository y DTOs.
- **Contratos consistentes**: validación con DTOs, respuestas serializadas y errores con formato único.
- **Persistencia controlada**: migraciones versionadas y repositorio genérico para no duplicar lógica de acceso a datos.
- **Seguridad desde el inicio**: JWT, RBAC por permisos, rate limiting y headers seguros.
- **Internacionalización**: todos los mensajes pasan por i18n, facilitando sumar idiomas.
- **Almacenamiento desacoplado**: patrón Strategy para archivos (S3 hoy, otro proveedor mañana).

## Roadmap

### Fase 1 — MVP

1. **Catálogo**: artículos, categorías, unidades de medida y precios.
2. **Inventario**: existencias, movimientos de stock y alertas de stock mínimo.
3. **Búsqueda**: artículos por nombre, código interno, categoría y filtros combinados.
4. **Balances**: stock valorizado y movimientos.

### Fases siguientes

5. **Ventas y caja**: ventas, medios de pago y cierre de caja.
6. **Compras y proveedores**: órdenes de compra, recepción y cuentas con proveedores.
7. **Clientes**: datos y cuenta corriente.
8. **Presupuestos y listas de precios**.
9. **Multi-depósito**: stock por sucursal o depósito.
10. **Facturación e IVA**.
11. **Códigos de barras** y lectores.
12. **Auditoría**: trazabilidad de operaciones sensibles.

## Licencia

UNLICENSED — uso privado.
