import CustomerFormModal from "@/components/customers/CustomerFormModal";
import MovementFormModal from "@/components/movements/MovementFormModal";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import Card, { CardHeader } from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Skeleton from "@/components/ui/Skeleton";
import StatCard from "@/components/ui/StatCard";
import { useGetArticlesQuery } from "@/store/services/ArticleService";
import {
  useDeleteCustomerMutation,
  useGetCustomerQuery
} from "@/store/services/CustomerService";
import { useGetStockMovementsQuery } from "@/store/services/StockMovementService";
import { Customer } from "@/types/api";
import {
  formatCustomerDocument,
  formatDate,
  formatNumber,
  formatQuantity,
  getApiErrorMessage
} from "@/utils/format";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { ReactNode, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Clock,
  Edit2,
  Package,
  Repeat,
  Trash2
} from "react-feather";

const PAGE_SIZE = 10;

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-5 py-3">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
        {label}
      </dt>
      <dd className="break-words text-sm text-ink-800">{children}</dd>
    </div>
  );
}

export default function CustomerDetailPage() {
  const router = useRouter();
  const customerId = typeof router.query.id === "string" ? router.query.id : "";

  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [movementOpen, setMovementOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const customerQuery = useGetCustomerQuery(customerId, {
    skip: !customerId
  });
  const movementsQuery = useGetStockMovementsQuery(
    {
      customerId,
      type: "Exit",
      currentPage: page,
      pageSize: PAGE_SIZE
    },
    { skip: !customerId }
  );
  const articlesQuery = useGetArticlesQuery(
    { currentPage: 0, pageSize: 200 },
    { skip: !movementOpen }
  );

  const [deleteCustomer, deleteState] = useDeleteCustomerMutation();

  const customer = customerQuery.data;
  const movements = movementsQuery.data;
  const error = customerQuery.error;

  useEffect(() => {
    setPage(0);
  }, [customerId]);

  const handleDelete = async () => {
    if (!customerId) return;
    setDeleteError("");
    try {
      await deleteCustomer(customerId).unwrap();
      setDeleteOpen(false);
      void router.push("/clientes");
    } catch (deleteApiError) {
      setDeleteError(
        getApiErrorMessage(deleteApiError, "No pudimos eliminar el cliente.")
      );
    }
  };

  if (!router.isReady || (customerId && customerQuery.isLoading)) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-24" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-[118px]" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          <Skeleton className="h-80 xl:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="space-y-6">
        <Link
          href="/clientes"
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-500 transition-colors hover:text-ink-900"
        >
          <ArrowLeft size={13} /> Volver a clientes
        </Link>

        <Alert>
          No pudimos cargar el cliente: {getApiErrorMessage(error)}
          <button
            type="button"
            onClick={() => customerQuery.refetch()}
            className="ml-2 font-semibold underline underline-offset-2"
          >
            Reintentar
          </button>
        </Alert>

        <ButtonLink
          href="/clientes"
          variant="secondary"
          icon={<ArrowLeft size={14} />}
        >
          Volver al registro
        </ButtonLink>
      </div>
    );
  }

  const stats = customer.stats;
  const document = customer.documentNumber
    ? formatCustomerDocument(customer.documentType, customer.documentNumber)
    : "Sin documento";

  return (
    <>
      <Head>
        <title>{customer.name} · Clientes · La Ferre</title>
        <meta
          name="description"
          content={`Ficha del cliente ${customer.name} y su historial de salidas de stock.`}
        />
      </Head>

      <div className="space-y-6">
        <Link
          href="/clientes"
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-500 transition-colors hover:text-ink-900"
        >
          <ArrowLeft size={13} /> Volver a clientes
        </Link>

        <PageHeader
          eyebrow="Ficha de cliente"
          title={customer.name}
          description={`${document} · Cliente desde ${formatDate(customer.createdAt)}`}
          actions={
            <>
              <Button
                variant="secondary"
                icon={<Edit2 size={14} />}
                onClick={() => {
                  setEditingCustomer(customer);
                  setFormOpen(true);
                }}
              >
                Editar cliente
              </Button>
              <Button
                icon={<Repeat size={14} />}
                onClick={() => setMovementOpen(true)}
              >
                Registrar salida
              </Button>
            </>
          }
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            tone="dark"
            label="Salidas registradas"
            value={formatNumber(stats.totalExits)}
            hint="Movimientos de salida asociados"
            icon={<Repeat size={18} />}
          />
          <StatCard
            label="Unidades despachadas"
            value={formatNumber(stats.totalUnits)}
            hint="Suma de cantidades retiradas"
            icon={<Package size={18} />}
          />
          <StatCard
            label="Artículos distintos"
            value={formatNumber(stats.distinctArticles)}
            hint="Productos retirados por el cliente"
            icon={<Box size={18} />}
          />
          <StatCard
            label="Última salida"
            value={stats.lastExitAt ? formatDate(stats.lastExitAt) : "—"}
            hint={
              stats.lastExitAt
                ? "Fecha del último retiro"
                : "Sin salidas registradas"
            }
            icon={<Clock size={18} />}
          />
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <Card flush className="xl:col-span-2">
            <div className="flex flex-col gap-2 border-b border-ink-200 p-5 sm:flex-row sm:items-center sm:justify-between">
              <CardHeader
                title="Historial de salidas"
                description="Movimientos de stock asociados a este cliente."
              />
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                {movements
                  ? `${movements.count} salida${movements.count === 1 ? "" : "s"}`
                  : "—"}
                {movementsQuery.isFetching ? " · actualizando" : ""}
              </p>
            </div>

            {movementsQuery.error && (
              <div className="p-4">
                <Alert>
                  No pudimos cargar el historial:{" "}
                  {getApiErrorMessage(movementsQuery.error)}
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
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-12" />
                ))}
              </div>
            ) : !movements || movements.items.length === 0 ? (
              <EmptyState
                icon={<Repeat size={20} />}
                title="Sin salidas registradas"
                description="Cuando registres una salida de stock para este cliente, va a aparecer acá."
                action={
                  <Button
                    icon={<Repeat size={15} />}
                    onClick={() => setMovementOpen(true)}
                  >
                    Registrar salida
                  </Button>
                }
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="table-base min-w-[760px]">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Artículo</th>
                        <th className="text-right">Cantidad</th>
                        <th className="text-right">Stock</th>
                        <th>Motivo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {movements.items.map((movement) => {
                        const article = movement.article;
                        const quantity = formatQuantity(
                          Math.abs(movement.quantity),
                          article?.unitOfMeasure
                        );

                        return (
                          <tr key={movement.id}>
                            <td className="whitespace-nowrap text-xs text-ink-500">
                              {formatDate(movement.createdAt)}
                            </td>
                            <td className="max-w-[240px]">
                              {article ? (
                                <Link
                                  href={`/articulos?search=${encodeURIComponent(
                                    article.sku
                                  )}`}
                                  className="block truncate text-sm font-medium text-ink-900 hover:underline"
                                >
                                  {article.name}
                                </Link>
                              ) : (
                                <p className="truncate text-sm font-medium text-ink-900">
                                  Artículo eliminado
                                </p>
                              )}
                              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-400">
                                {article?.sku ?? movement.articleId.slice(0, 8)}
                              </p>
                            </td>
                            <td className="text-right font-semibold tabular-nums text-ink-900">
                              {quantity}
                            </td>
                            <td className="whitespace-nowrap text-right text-xs tabular-nums text-ink-500">
                              <span>
                                {formatQuantity(movement.previousStock)}
                              </span>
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

                <Pagination
                  page={page}
                  pageSize={PAGE_SIZE}
                  count={movements.count}
                  onChange={setPage}
                />
              </>
            )}
          </Card>

          <Card flush>
            <div className="border-b border-ink-200 p-5">
              <CardHeader
                title="Datos del cliente"
                description="Información de contacto registrada."
              />
            </div>

            <dl className="divide-y divide-ink-100">
              <InfoRow label="Documento">
                {customer.documentNumber ? (
                  <Badge tone="outline">{document}</Badge>
                ) : (
                  <span className="text-ink-400">Sin documento</span>
                )}
              </InfoRow>
              <InfoRow label="Email">
                {customer.email ? (
                  <a
                    href={`mailto:${customer.email}`}
                    className="hover:underline"
                  >
                    {customer.email}
                  </a>
                ) : (
                  <span className="text-ink-400">Sin email</span>
                )}
              </InfoRow>
              <InfoRow label="Teléfono">
                {customer.phone ? (
                  <a href={`tel:${customer.phone}`} className="hover:underline">
                    {customer.phone}
                  </a>
                ) : (
                  <span className="text-ink-400">Sin teléfono</span>
                )}
              </InfoRow>
              <InfoRow label="Dirección">
                {customer.address || (
                  <span className="text-ink-400">Sin dirección</span>
                )}
              </InfoRow>
              <InfoRow label="Ciudad">
                {customer.city || (
                  <span className="text-ink-400">Sin ciudad</span>
                )}
              </InfoRow>
              <InfoRow label="Notas">
                {customer.notes ? (
                  <span className="whitespace-pre-line">{customer.notes}</span>
                ) : (
                  <span className="text-ink-400">Sin notas</span>
                )}
              </InfoRow>
              <InfoRow label="Última actualización">
                {formatDate(customer.updatedAt)}
              </InfoRow>
            </dl>

            <div className="border-t border-ink-200 p-5">
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 size={14} />}
                onClick={() => {
                  setDeleteError("");
                  setDeleteOpen(true);
                }}
              >
                Eliminar cliente
              </Button>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-400">
                Se oculta del registro y conserva el historial de salidas.
              </p>
            </div>
          </Card>
        </div>
      </div>

      <CustomerFormModal
        open={formOpen}
        customer={editingCustomer}
        onClose={() => {
          setFormOpen(false);
          setEditingCustomer(null);
        }}
      />

      <MovementFormModal
        open={movementOpen}
        articles={articlesQuery.data?.items ?? []}
        customers={[customer]}
        defaultType="Exit"
        defaultCustomerId={customer.id}
        onClose={() => setMovementOpen(false)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Eliminar cliente"
        description={`¿Seguro que querés eliminar a “${customer.name}”? Se ocultará del registro pero sus movimientos de stock se conservan.`}
        confirmLabel="Eliminar cliente"
        loading={deleteState.isLoading}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteError("");
        }}
      />
    </>
  );
}
