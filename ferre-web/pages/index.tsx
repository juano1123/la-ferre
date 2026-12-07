import { ButtonLink } from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Card, { CardHeader } from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import StatCard from "@/components/ui/StatCard";
import Alert from "@/components/ui/Alert";
import { useCurrency } from "@/context/CurrencyContext";
import {
  useGetLowStockArticlesQuery,
  useGetStockBalanceQuery
} from "@/store/services/ArticleService";
import { useGetCategoryTreeQuery } from "@/store/services/CategoryService";
import { useGetStockMovementsQuery } from "@/store/services/StockMovementService";
import {
  formatDate,
  formatNumber,
  formatPercent,
  formatQuantity,
  getApiErrorMessage,
  getMovementTypeMeta,
  getStockStatus
} from "@/utils/format";
import { countCategoryTree } from "@/utils/categories";
import Head from "next/head";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Box,
  DollarSign,
  Layers,
  Package,
  Plus,
  Repeat
} from "react-feather";

export default function DashboardPage() {
  const { format, currency } = useCurrency();
  const balanceQuery = useGetStockBalanceQuery();
  const lowStockQuery = useGetLowStockArticlesQuery({
    currentPage: 0,
    pageSize: 5
  });
  const movementsQuery = useGetStockMovementsQuery({
    currentPage: 0,
    pageSize: 6
  });
  const categoriesQuery = useGetCategoryTreeQuery();

  const balance = balanceQuery.data;
  const lowStock = lowStockQuery.data;
  const movements = movementsQuery.data;
  const categoriesCount = categoriesQuery.data
    ? countCategoryTree(categoriesQuery.data)
    : undefined;

  const isLoading = balanceQuery.isLoading;
  const error = balanceQuery.error;

  const topCategories = (balance?.byCategory ?? [])
    .slice()
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 6);

  return (
    <>
      <Head>
        <title>Resumen · La Ferre</title>
        <meta
          name="description"
          content="Resumen del inventario de La Ferre."
        />
      </Head>

      <div className="space-y-6">
        <PageHeader
          eyebrow="Panel de control"
          title="Resumen del inventario"
          description="Estado actual del stock, alertas de reposición y últimos movimientos registrados."
          actions={
            <>
              <ButtonLink
                href="/movimientos?nuevo=1"
                variant="secondary"
                icon={<Repeat size={14} />}
              >
                Registrar movimiento
              </ButtonLink>
              <ButtonLink href="/articulos?nuevo=1" icon={<Plus size={15} />}>
                Nuevo artículo
              </ButtonLink>
            </>
          }
        />

        {error && (
          <Alert>
            No pudimos cargar el resumen: {getApiErrorMessage(error)}
            <button
              type="button"
              onClick={() => balanceQuery.refetch()}
              className="ml-2 font-semibold underline underline-offset-2"
            >
              Reintentar
            </button>
          </Alert>
        )}

        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-[118px]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              tone="dark"
              label="Valor del stock"
              value={format(balance?.totalValue ?? 0)}
              hint={
                currency === "UYU"
                  ? "Valorizado en pesos uruguayos"
                  : "Convertido a dólares"
              }
              icon={<DollarSign size={18} />}
            />
            <StatCard
              label="Artículos"
              value={formatNumber(balance?.totalArticles ?? 0)}
              hint={
                categoriesCount !== undefined
                  ? `${categoriesCount} categorías activas`
                  : "En catálogo"
              }
              icon={<Box size={18} />}
            />
            <StatCard
              label="Unidades en stock"
              value={formatNumber(balance?.totalUnits ?? 0)}
              hint="Suma de todas las existencias"
              icon={<Package size={18} />}
            />
            <StatCard
              label="Alertas de stock"
              value={formatNumber(lowStock?.count ?? 0)}
              hint="En o por debajo del mínimo"
              icon={<AlertTriangle size={18} />}
            />
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-5">
          <Card flush className="xl:col-span-3">
            <div className="border-b border-ink-200 p-5">
              <CardHeader
                title="Stock por categoría"
                description="Valor del inventario agrupado por categoría."
                action={
                  <Link
                    href="/categorias"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500 hover:text-ink-900"
                  >
                    Ver todas <ArrowUpRight size={12} />
                  </Link>
                }
              />
            </div>

            <div className="p-5">
              {balanceQuery.isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Skeleton key={index} className="h-8" />
                  ))}
                </div>
              ) : topCategories.length === 0 ? (
                <EmptyState
                  icon={<Layers size={20} />}
                  title="Sin categorías con stock"
                  description="Cuando cargues artículos, acá vas a ver la distribución del inventario."
                />
              ) : (
                <ul className="space-y-4">
                  {topCategories.map((category) => {
                    const percent =
                      balance && balance.totalValue > 0
                        ? (category.totalValue / balance.totalValue) * 100
                        : 0;
                    return (
                      <li key={category.categoryId ?? category.categoryName}>
                        <div className="mb-1.5 flex items-baseline justify-between gap-3">
                          <span className="truncate text-sm font-medium text-ink-800">
                            {category.categoryName ?? "Sin categoría"}
                          </span>
                          <span className="shrink-0 text-xs tabular-nums text-ink-500">
                            {format(category.totalValue)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="h-1.5 flex-1 bg-ink-100">
                            <div
                              className="h-full bg-ink-900"
                              style={{ width: `${Math.max(percent, 2)}%` }}
                            />
                          </div>
                          <span className="w-10 text-right text-[10px] font-semibold tabular-nums text-ink-400">
                            {formatPercent(percent)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Card>

          <Card flush className="xl:col-span-2">
            <div className="border-b border-ink-200 p-5">
              <CardHeader
                title="Movimientos recientes"
                description="Últimos registros de stock."
                action={
                  <Link
                    href="/movimientos"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500 hover:text-ink-900"
                  >
                    Ver todos <ArrowUpRight size={12} />
                  </Link>
                }
              />
            </div>

            {movementsQuery.isLoading ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-10" />
                ))}
              </div>
            ) : !movements || movements.items.length === 0 ? (
              <EmptyState
                icon={<Repeat size={20} />}
                title="Sin movimientos"
                description="Registrá tu primera entrada o salida de stock."
              />
            ) : (
              <ul className="divide-y divide-ink-100">
                {movements.items.map((movement) => {
                  const meta = getMovementTypeMeta(movement.type);
                  const quantity =
                    movement.type === "Adjustment"
                      ? `${movement.quantity > 0 ? "+" : ""}${formatNumber(movement.quantity)}`
                      : `${meta.sign}${formatNumber(movement.quantity)}`;

                  return (
                    <li
                      key={movement.id}
                      className="flex items-center gap-3 px-5 py-3"
                    >
                      <Badge
                        tone={meta.tone}
                        className="w-[74px] justify-center"
                      >
                        {meta.label}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink-800">
                          {movement.article?.name ?? "Artículo"}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.1em] text-ink-400">
                          {formatDate(movement.createdAt)}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-ink-900">
                        {quantity}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <Card flush>
          <div className="flex flex-col gap-2 border-b border-ink-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <CardHeader
              title="Reposición sugerida"
              description="Artículos en o por debajo del stock mínimo."
            />
            <Link
              href="/articulos?stock=bajo"
              className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500 hover:text-ink-900"
            >
              Ver todos <ArrowUpRight size={12} />
            </Link>
          </div>

          {lowStockQuery.isLoading ? (
            <div className="space-y-2 p-5">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-10" />
              ))}
            </div>
          ) : !lowStock || lowStock.items.length === 0 ? (
            <EmptyState
              icon={<AlertTriangle size={20} />}
              title="Todo el stock está en orden"
              description="Ningún artículo está por debajo de su mínimo configurado."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Artículo</th>
                    <th>SKU</th>
                    <th className="text-right">Stock actual</th>
                    <th className="text-right">Mínimo</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.items.map((article) => {
                    const status = getStockStatus(article);
                    return (
                      <tr key={article.id}>
                        <td>
                          <Link
                            href={`/articulos?search=${encodeURIComponent(article.sku)}`}
                            className="font-medium text-ink-900 hover:underline"
                          >
                            {article.name}
                          </Link>
                          <p className="text-[10px] uppercase tracking-[0.1em] text-ink-400">
                            {article.category?.name ?? "Sin categoría"}
                          </p>
                        </td>
                        <td className="font-mono text-xs text-ink-500">
                          {article.sku}
                        </td>
                        <td className="text-right font-medium tabular-nums">
                          {formatQuantity(
                            article.currentStock,
                            article.unitOfMeasure
                          )}
                        </td>
                        <td className="text-right tabular-nums text-ink-500">
                          {formatNumber(article.minStock)}
                        </td>
                        <td>
                          <Badge tone={status.tone}>{status.label}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
