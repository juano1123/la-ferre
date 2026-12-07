import MovementFormModal from "@/components/movements/MovementFormModal";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { useGetArticlesQuery } from "@/store/services/ArticleService";
import { useGetCustomersQuery } from "@/store/services/CustomerService";
import { useGetStockMovementsQuery } from "@/store/services/StockMovementService";
import { StockMovementType } from "@/types/api";
import {
  formatCustomerDocument,
  formatDateTime,
  formatQuantity,
  getApiErrorMessage,
  getMovementTypeMeta,
  MOVEMENT_TYPE_OPTIONS
} from "@/utils/format";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { ArrowRight, Plus, Repeat, X } from "react-feather";

const PAGE_SIZE = 10;

export default function MovementsPage() {
  const router = useRouter();

  const [type, setType] = useState<StockMovementType | "">("");
  const [articleId, setArticleId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);

  const movementsQuery = useGetStockMovementsQuery({
    currentPage: page,
    pageSize: PAGE_SIZE,
    type: type || undefined,
    articleId: articleId || undefined,
    customerId: customerId || undefined
  });

  const articlesQuery = useGetArticlesQuery({ currentPage: 0, pageSize: 200 });
  const customersQuery = useGetCustomersQuery({
    currentPage: 0,
    pageSize: 200
  });
  const data = movementsQuery.data;
  const error = movementsQuery.error;
  const hasFilters = Boolean(type) || Boolean(articleId) || Boolean(customerId);

  useEffect(() => {
    if (router.query.nuevo === "1") setFormOpen(true);
  }, [router.query.nuevo]);

  return (
    <>
      <Head>
        <title>Movimientos · La Ferre</title>
        <meta
          name="description"
          content="Historial de entradas, salidas y ajustes de stock de La Ferre."
        />
      </Head>

      <div className="space-y-6">
        <PageHeader
          eyebrow="Stock"
          title="Movimientos"
          description="Cada entrada, salida o ajuste queda registrado con su stock anterior y resultante."
          actions={
            <Button icon={<Plus size={15} />} onClick={() => setFormOpen(true)}>
              Registrar movimiento
            </Button>
          }
        />

        <Card flush>
          <div className="flex flex-col gap-3 border-b border-ink-200 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select
                value={type}
                onChange={(event) => {
                  setType(event.target.value as StockMovementType | "");
                  setPage(0);
                }}
                aria-label="Filtrar por tipo de movimiento"
                className="w-full sm:w-44"
              >
                <option value="">Todos los tipos</option>
                {MOVEMENT_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>

              <Select
                value={articleId}
                onChange={(event) => {
                  setArticleId(event.target.value);
                  setPage(0);
                }}
                aria-label="Filtrar por artículo"
                className="w-full sm:w-64"
              >
                <option value="">Todos los artículos</option>
                {(articlesQuery.data?.items ?? []).map((article) => (
                  <option key={article.id} value={article.id}>
                    {article.sku} · {article.name}
                  </option>
                ))}
              </Select>

              <Select
                value={customerId}
                onChange={(event) => {
                  setCustomerId(event.target.value);
                  setPage(0);
                }}
                aria-label="Filtrar por cliente"
                className="w-full sm:w-48"
              >
                <option value="">Todos los clientes</option>
                {(customersQuery.data?.items ?? []).map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </Select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setType("");
                    setArticleId("");
                    setCustomerId("");
                    setPage(0);
                  }}
                  className="inline-flex h-10 items-center justify-center gap-2 border border-ink-300 bg-white px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-600 transition-colors hover:border-ink-900 hover:text-ink-900"
                >
                  <X size={13} /> Limpiar
                </button>
              )}
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              {data
                ? `${data.count} movimiento${data.count === 1 ? "" : "s"}`
                : "—"}
              {movementsQuery.isFetching ? " · actualizando" : ""}
            </p>
          </div>

          {error && (
            <div className="p-4">
              <Alert>
                No pudimos cargar los movimientos: {getApiErrorMessage(error)}
                <button
                  type="button"
                  onClick={() => movementsQuery.refetch()}
                  className="ml-2 font-semibold underline underline-offset-2"
                >
                  Reintentar
                </button>
              </Alert>
            </div>
          )}

          {movementsQuery.isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 7 }).map((_, index) => (
                <Skeleton key={index} className="h-12" />
              ))}
            </div>
          ) : !data || data.items.length === 0 ? (
            <EmptyState
              icon={<Repeat size={20} />}
              title={
                hasFilters
                  ? "Sin movimientos para estos filtros"
                  : "Todavía no hay movimientos"
              }
              description={
                hasFilters
                  ? "Probá con otro artículo, tipo de movimiento o cliente."
                  : "Registrá la primera entrada para comenzar el historial de stock."
              }
              action={
                hasFilters ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setType("");
                      setArticleId("");
                      setCustomerId("");
                      setPage(0);
                    }}
                  >
                    Limpiar filtros
                  </Button>
                ) : (
                  <Button
                    icon={<Plus size={15} />}
                    onClick={() => setFormOpen(true)}
                  >
                    Registrar movimiento
                  </Button>
                )
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base min-w-[960px]">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Artículo</th>
                    <th>Cliente</th>
                    <th>Tipo</th>
                    <th className="text-right">Cantidad</th>
                    <th className="text-right">Stock</th>
                    <th>Motivo</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((movement) => {
                    const meta = getMovementTypeMeta(movement.type);
                    const unit = movement.article?.unitOfMeasure;
                    const quantity =
                      movement.type === "Adjustment"
                        ? formatQuantity(movement.quantity, unit)
                        : `${meta.sign}${formatQuantity(Math.abs(movement.quantity), unit)}`;

                    return (
                      <tr key={movement.id}>
                        <td className="whitespace-nowrap text-xs text-ink-500">
                          {formatDateTime(movement.createdAt)}
                        </td>
                        <td className="max-w-[260px]">
                          <p className="truncate text-sm font-medium text-ink-900">
                            {movement.article?.name ?? "Artículo eliminado"}
                          </p>
                          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-400">
                            {movement.article?.sku ??
                              movement.articleId.slice(0, 8)}
                          </p>
                        </td>
                        <td className="max-w-[180px]">
                          {movement.customer ? (
                            <>
                              <p className="truncate text-xs font-medium text-ink-900">
                                {movement.customer.name}
                              </p>
                              <p className="truncate text-[10px] text-ink-400">
                                {movement.customer.documentNumber
                                  ? formatCustomerDocument(
                                      movement.customer.documentType,
                                      movement.customer.documentNumber
                                    )
                                  : "Sin documento"}
                              </p>
                            </>
                          ) : movement.customerId ? (
                            <span className="text-xs italic text-ink-400">
                              Cliente eliminado
                            </span>
                          ) : (
                            <span className="text-xs text-ink-400">—</span>
                          )}
                        </td>
                        <td>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </td>
                        <td className="text-right font-semibold tabular-nums text-ink-900">
                          {quantity}
                        </td>
                        <td className="whitespace-nowrap text-right text-xs tabular-nums text-ink-500">
                          <span>{formatQuantity(movement.previousStock)}</span>
                          <ArrowRight
                            size={11}
                            className="mx-1 inline align-middle"
                          />
                          <span className="font-semibold text-ink-900">
                            {formatQuantity(movement.resultingStock)}
                          </span>
                        </td>
                        <td className="max-w-[220px] truncate text-xs text-ink-500">
                          {movement.reason || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {data && data.items.length > 0 && (
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              count={data.count}
              onChange={setPage}
            />
          )}
        </Card>
      </div>

      <MovementFormModal
        open={formOpen}
        articles={articlesQuery.data?.items ?? []}
        customers={customersQuery.data?.items ?? []}
        onClose={() => setFormOpen(false)}
      />
    </>
  );
}
