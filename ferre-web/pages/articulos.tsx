import ArticleFormModal from "@/components/articles/ArticleFormModal";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { useCurrency } from "@/context/CurrencyContext";
import {
  useDeleteArticleMutation,
  useGetArticlesQuery,
  useGetLowStockArticlesQuery
} from "@/store/services/ArticleService";
import { useGetCategoryTreeQuery } from "@/store/services/CategoryService";
import { Article } from "@/types/api";
import { flattenCategoryTree } from "@/utils/categories";
import { classNames } from "@/utils/classNames";
import {
  formatQuantity,
  getApiErrorMessage,
  getStockStatus
} from "@/utils/format";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Box,
  Edit2,
  Plus,
  Search,
  Trash2,
  X
} from "react-feather";

const PAGE_SIZE = 8;

export default function ArticlesPage() {
  const router = useRouter();
  const { format } = useCurrency();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Article | null>(null);
  const [deleting, setDeleting] = useState<Article | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const [deleteArticle, deleteState] = useDeleteArticleMutation();
  const categoriesQuery = useGetCategoryTreeQuery();

  const articlesQuery = useGetArticlesQuery(
    {
      search: debouncedSearch || undefined,
      categoryId: categoryId || undefined,
      currentPage: page,
      pageSize: PAGE_SIZE
    },
    { skip: lowStockOnly }
  );

  const lowStockQuery = useGetLowStockArticlesQuery(
    { currentPage: page, pageSize: PAGE_SIZE },
    { skip: !lowStockOnly }
  );

  const activeQuery = lowStockOnly ? lowStockQuery : articlesQuery;
  const data = activeQuery.data;
  const error = activeQuery.error;
  const isLoading = activeQuery.isLoading;

  const categoryOptions = useMemo(
    () => flattenCategoryTree(categoriesQuery.data ?? []),
    [categoriesQuery.data]
  );

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!router.isReady) return;
    const querySearch = router.query.search;
    if (typeof querySearch === "string") {
      setSearch(querySearch);
      setDebouncedSearch(querySearch.trim());
    }
    if (router.query.stock === "bajo") setLowStockOnly(true);
  }, [router.isReady, router.query.search, router.query.stock]);

  useEffect(() => {
    if (router.query.nuevo === "1") {
      setEditing(null);
      setFormOpen(true);
    }
  }, [router.query.nuevo]);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteError("");
    try {
      await deleteArticle(deleting.id).unwrap();
      setDeleting(null);
    } catch (deleteApiError) {
      setDeleteError(
        getApiErrorMessage(deleteApiError, "No pudimos eliminar el artículo.")
      );
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (article: Article) => {
    setEditing(article);
    setFormOpen(true);
  };

  const hasFilters =
    Boolean(debouncedSearch) || Boolean(categoryId) || lowStockOnly;

  return (
    <>
      <Head>
        <title>Artículos · La Ferre</title>
        <meta name="description" content="Catálogo de artículos de La Ferre." />
      </Head>

      <div className="space-y-6">
        <PageHeader
          eyebrow="Catálogo"
          title="Artículos"
          description="Administrá el catálogo, controlá el stock disponible y detectá reposiciones."
          actions={
            <Button icon={<Plus size={15} />} onClick={openCreate}>
              Nuevo artículo
            </Button>
          }
        />

        <Card flush>
          <div className="flex flex-col gap-3 border-b border-ink-200 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
                  <Search size={15} />
                </span>
                <Input
                  type="search"
                  placeholder="Buscar por nombre, SKU o descripción"
                  className="pl-9"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(0);
                  }}
                  aria-label="Buscar artículos"
                />
              </div>

              <Select
                value={categoryId}
                onChange={(event) => {
                  setCategoryId(event.target.value);
                  setPage(0);
                }}
                aria-label="Filtrar por categoría"
                className="w-full sm:w-52"
              >
                <option value="">Todas las categorías</option>
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {`${"— ".repeat(category.depth)}${category.name}`}
                  </option>
                ))}
              </Select>

              <button
                type="button"
                onClick={() => {
                  setLowStockOnly((current) => !current);
                  setPage(0);
                }}
                aria-pressed={lowStockOnly}
                className={classNames(
                  "inline-flex h-10 items-center justify-center gap-2 border px-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors",
                  lowStockOnly
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-ink-300 bg-white text-ink-600 hover:border-ink-900 hover:text-ink-900"
                )}
              >
                <AlertTriangle size={14} />
                Stock bajo
                {lowStockOnly && <X size={13} />}
              </button>
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              {data
                ? `${data.count} artículo${data.count === 1 ? "" : "s"}`
                : "—"}
              {activeQuery.isFetching ? " · actualizando" : ""}
            </p>
          </div>

          {error && (
            <div className="p-4">
              <Alert>
                No pudimos cargar los artículos: {getApiErrorMessage(error)}
                <button
                  type="button"
                  onClick={() => activeQuery.refetch()}
                  className="ml-2 font-semibold underline underline-offset-2"
                >
                  Reintentar
                </button>
              </Alert>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-12" />
              ))}
            </div>
          ) : !data || data.items.length === 0 ? (
            <EmptyState
              icon={<Box size={20} />}
              title={hasFilters ? "Sin resultados" : "Todavía no hay artículos"}
              description={
                hasFilters
                  ? "Probá con otra búsqueda o quitá los filtros."
                  : "Creá el primer artículo para empezar a controlar el stock."
              }
              action={
                hasFilters ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSearch("");
                      setDebouncedSearch("");
                      setCategoryId("");
                      setLowStockOnly(false);
                      setPage(0);
                    }}
                  >
                    Limpiar filtros
                  </Button>
                ) : (
                  <Button icon={<Plus size={15} />} onClick={openCreate}>
                    Nuevo artículo
                  </Button>
                )
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base min-w-[840px]">
                <thead>
                  <tr>
                    <th>Artículo</th>
                    <th>SKU</th>
                    <th>Categoría</th>
                    <th className="text-right">Stock</th>
                    <th className="text-right">Precio venta</th>
                    <th>Estado</th>
                    <th className="w-[96px] text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((article) => {
                    const status = getStockStatus(article);
                    return (
                      <tr key={article.id}>
                        <td className="max-w-[280px]">
                          <p className="truncate font-medium text-ink-900">
                            {article.name}
                          </p>
                          <p className="truncate text-xs text-ink-400">
                            {article.description || "Sin descripción"}
                          </p>
                        </td>
                        <td className="font-mono text-xs text-ink-500">
                          {article.sku}
                        </td>
                        <td className="text-xs text-ink-600">
                          {article.category?.name ?? "Sin categoría"}
                        </td>
                        <td className="text-right tabular-nums">
                          <span className="font-medium text-ink-900">
                            {formatQuantity(
                              article.currentStock,
                              article.unitOfMeasure
                            )}
                          </span>
                          <span className="block text-[10px] text-ink-400">
                            mín.{" "}
                            {formatQuantity(
                              article.minStock,
                              article.unitOfMeasure
                            )}
                          </span>
                        </td>
                        <td className="text-right font-medium tabular-nums text-ink-900">
                          {format(article.salePrice)}
                        </td>
                        <td>
                          <Badge tone={status.tone}>{status.label}</Badge>
                        </td>
                        <td>
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(article)}
                              aria-label={`Editar ${article.name}`}
                              title="Editar"
                              className="flex h-8 w-8 items-center justify-center border border-transparent text-ink-400 transition-colors hover:border-ink-300 hover:bg-white hover:text-ink-900"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError("");
                                setDeleting(article);
                              }}
                              aria-label={`Eliminar ${article.name}`}
                              title="Eliminar"
                              className="flex h-8 w-8 items-center justify-center border border-transparent text-ink-400 transition-colors hover:border-error-200/40 hover:bg-error-50 hover:text-error-200"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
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

      <ArticleFormModal
        open={formOpen}
        article={editing}
        categories={categoriesQuery.data ?? []}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Eliminar artículo"
        description={`¿Seguro que querés eliminar “${deleting?.name ?? ""}”? Se ocultará del catálogo pero su historial de stock se conserva.`}
        confirmLabel="Eliminar artículo"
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
