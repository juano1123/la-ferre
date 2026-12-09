import CustomerFormModal from "@/components/customers/CustomerFormModal";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Skeleton from "@/components/ui/Skeleton";
import {
  useDeleteCustomerMutation,
  useGetCustomersQuery
} from "@/store/services/CustomerService";
import { Customer } from "@/types/api";
import {
  formatCustomerDocument,
  formatDate,
  getApiErrorMessage
} from "@/utils/format";
import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Edit2,
  Plus,
  Search,
  Trash2,
  Users,
  X
} from "react-feather";

const PAGE_SIZE = 10;

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState<Customer | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const [deleteCustomer, deleteState] = useDeleteCustomerMutation();

  const customersQuery = useGetCustomersQuery({
    search: debouncedSearch || undefined,
    currentPage: page,
    pageSize: PAGE_SIZE
  });

  const data = customersQuery.data;
  const error = customersQuery.error;
  const hasFilters = Boolean(debouncedSearch);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteError("");
    try {
      await deleteCustomer(deleting.id).unwrap();
      setDeleting(null);
    } catch (deleteApiError) {
      setDeleteError(
        getApiErrorMessage(deleteApiError, "No pudimos eliminar el cliente.")
      );
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setFormOpen(true);
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setPage(0);
  };

  return (
    <>
      <Head>
        <title>Clientes · La Ferre</title>
        <meta
          name="description"
          content="Registro de clientes de La Ferre para asociar a las salidas de stock."
        />
      </Head>

      <div className="space-y-6">
        <PageHeader
          eyebrow="Registro"
          title="Clientes"
          description="Centralizá los datos de contacto y asociá clientes a las salidas de stock."
          actions={
            <Button icon={<Plus size={15} />} onClick={openCreate}>
              Nuevo cliente
            </Button>
          }
        />

        <Card flush>
          <div className="flex flex-col gap-3 border-b border-ink-200 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-80">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
                  <Search size={15} />
                </span>
                <Input
                  type="search"
                  placeholder="Buscar por nombre, CI/RUT, email o teléfono"
                  className="pl-9"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(0);
                  }}
                  aria-label="Buscar clientes"
                />
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-10 items-center justify-center gap-2 border border-ink-300 bg-white px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-600 transition-colors hover:border-ink-900 hover:text-ink-900"
                >
                  <X size={13} /> Limpiar
                </button>
              )}
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              {data
                ? `${data.count} cliente${data.count === 1 ? "" : "s"}`
                : "—"}
              {customersQuery.isFetching ? " · actualizando" : ""}
            </p>
          </div>

          {error && (
            <div className="p-4">
              <Alert>
                No pudimos cargar los clientes: {getApiErrorMessage(error)}
                <button
                  type="button"
                  onClick={() => customersQuery.refetch()}
                  className="ml-2 font-semibold underline underline-offset-2"
                >
                  Reintentar
                </button>
              </Alert>
            </div>
          )}

          {customersQuery.isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 7 }).map((_, index) => (
                <Skeleton key={index} className="h-12" />
              ))}
            </div>
          ) : !data || data.items.length === 0 ? (
            <EmptyState
              icon={<Users size={20} />}
              title={hasFilters ? "Sin resultados" : "Todavía no hay clientes"}
              description={
                hasFilters
                  ? "Probá con otra búsqueda o quitá el filtro."
                  : "Registrá el primer cliente para asociarlo a las salidas de stock."
              }
              action={
                hasFilters ? (
                  <Button variant="secondary" onClick={clearFilters}>
                    Limpiar filtros
                  </Button>
                ) : (
                  <Button icon={<Plus size={15} />} onClick={openCreate}>
                    Nuevo cliente
                  </Button>
                )
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base min-w-[960px]">
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Documento</th>
                    <th>Contacto</th>
                    <th>Ubicación</th>
                    <th>Alta</th>
                    <th className="w-[128px] text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((customer) => (
                    <tr key={customer.id}>
                      <td className="max-w-[260px]">
                        <Link
                          href={`/clientes/${customer.id}`}
                          className="block truncate font-medium text-ink-900 hover:underline"
                        >
                          {customer.name}
                        </Link>
                        <p className="truncate text-xs text-ink-400">
                          {customer.notes || "Sin notas"}
                        </p>
                      </td>
                      <td>
                        {customer.documentNumber ? (
                          <Badge tone="outline">
                            {formatCustomerDocument(
                              customer.documentType,
                              customer.documentNumber
                            )}
                          </Badge>
                        ) : (
                          <span className="text-xs text-ink-400">—</span>
                        )}
                      </td>
                      <td className="max-w-[220px]">
                        <p className="truncate text-xs text-ink-600">
                          {customer.email || "Sin email"}
                        </p>
                        <p className="truncate text-xs text-ink-400">
                          {customer.phone || "Sin teléfono"}
                        </p>
                      </td>
                      <td className="max-w-[200px]">
                        <p className="truncate text-xs text-ink-600">
                          {customer.city || "Sin ciudad"}
                        </p>
                        <p className="truncate text-xs text-ink-400">
                          {customer.address || "Sin dirección"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(customer.createdAt)}
                      </td>
                      <td>
                        <div className="flex justify-end gap-1">
                          <Link
                            href={`/clientes/${customer.id}`}
                            aria-label={`Ver ficha de ${customer.name}`}
                            title="Ver ficha"
                            className="flex h-8 w-8 items-center justify-center border border-transparent text-ink-400 transition-colors hover:border-ink-300 hover:bg-white hover:text-ink-900"
                          >
                            <ArrowRight size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEdit(customer)}
                            aria-label={`Editar ${customer.name}`}
                            title="Editar"
                            className="flex h-8 w-8 items-center justify-center border border-transparent text-ink-400 transition-colors hover:border-ink-300 hover:bg-white hover:text-ink-900"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError("");
                              setDeleting(customer);
                            }}
                            aria-label={`Eliminar ${customer.name}`}
                            title="Eliminar"
                            className="flex h-8 w-8 items-center justify-center border border-transparent text-ink-400 transition-colors hover:border-error-200/40 hover:bg-error-50 hover:text-error-200"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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

      <CustomerFormModal
        open={formOpen}
        customer={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Eliminar cliente"
        description={`¿Seguro que querés eliminar a “${deleting?.name ?? ""}”? Se ocultará del registro pero sus movimientos de stock se conservan.`}
        confirmLabel="Eliminar cliente"
        loading={deleteState.isLoading}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={() => {
          setDeleting(null);
          setDeleteError("");
        }}
      />
    </>
  );
}
