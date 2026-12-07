import CategoryFormModal from "@/components/categories/CategoryFormModal";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import {
  useDeleteCategoryMutation,
  useGetCategoryTreeQuery
} from "@/store/services/CategoryService";
import { Category, CategoryTreeNode } from "@/types/api";
import { countCategoryTree, flattenCategoryTree } from "@/utils/categories";
import { getApiErrorMessage } from "@/utils/format";
import { classNames } from "@/utils/classNames";
import Head from "next/head";
import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Layers,
  Edit2,
  Plus,
  Trash2
} from "react-feather";

interface CategoryRowProps {
  node: CategoryTreeNode;
  depth: number;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

function CategoryRow({
  node,
  depth,
  expanded,
  onToggle,
  onEdit,
  onDelete
}: CategoryRowProps) {
  const hasChildren = node.children.length > 0;
  const isOpen = expanded.has(node.id);

  return (
    <>
      <div
        className="flex items-start gap-3 border-b border-ink-100 py-3 pr-4 transition-colors hover:bg-ink-50/60"
        style={{ paddingLeft: 16 + depth * 22 }}
      >
        <button
          type="button"
          onClick={() => onToggle(node.id)}
          disabled={!hasChildren}
          aria-label={
            hasChildren
              ? isOpen
                ? "Contraer"
                : "Expandir"
              : "Sin subcategorías"
          }
          aria-expanded={hasChildren ? isOpen : undefined}
          className={classNames(
            "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border",
            hasChildren
              ? "border-ink-300 bg-white text-ink-600 hover:border-ink-900 hover:text-ink-900"
              : "border-transparent text-ink-300"
          )}
        >
          {hasChildren ? (
            isOpen ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )
          ) : (
            <span className="h-1 w-1 rounded-full bg-ink-300" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-ink-900">{node.name}</p>
            {depth === 0 && <Badge tone="outline">Raíz</Badge>}
            {hasChildren && (
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                {node.children.length} subcategoría
                {node.children.length === 1 ? "" : "s"}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-ink-400">
            {node.description || "Sin descripción"}
          </p>
        </div>

        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => onEdit(node)}
            aria-label={`Editar ${node.name}`}
            title="Editar"
            className="flex h-8 w-8 items-center justify-center text-ink-400 transition-colors hover:border hover:border-ink-300 hover:bg-white hover:text-ink-900"
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(node)}
            aria-label={`Eliminar ${node.name}`}
            title="Eliminar"
            className="flex h-8 w-8 items-center justify-center text-ink-400 transition-colors hover:border hover:border-error-200/40 hover:bg-error-50 hover:text-error-200"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {hasChildren &&
        isOpen &&
        node.children.map((child) => (
          <CategoryRow
            key={child.id}
            node={child}
            depth={depth + 1}
            expanded={expanded}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
    </>
  );
}

export default function CategoriesPage() {
  const treeQuery = useGetCategoryTreeQuery();
  const [deleteCategory, deleteState] = useDeleteCategoryMutation();

  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const tree = useMemo(() => treeQuery.data ?? [], [treeQuery.data]);
  const total = useMemo(() => countCategoryTree(tree), [tree]);
  const allIds = useMemo(
    () => flattenCategoryTree(tree).map((category) => category.id),
    [tree]
  );

  const toggleNode = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteError("");
    try {
      await deleteCategory(deleting.id).unwrap();
      setDeleting(null);
    } catch (error) {
      setDeleteError(
        getApiErrorMessage(error, "No pudimos eliminar la categoría.")
      );
    }
  };

  return (
    <>
      <Head>
        <title>Categorías · La Ferre</title>
        <meta
          name="description"
          content="Categorías del catálogo de La Ferre."
        />
      </Head>

      <div className="space-y-6">
        <PageHeader
          eyebrow="Catálogo"
          title="Categorías"
          description="Organizá el catálogo en una jerarquía clara para encontrar cada artículo rápido."
          actions={
            <Button icon={<Plus size={15} />} onClick={openCreate}>
              Nueva categoría
            </Button>
          }
        />

        <Card flush>
          <div className="flex flex-col gap-3 border-b border-ink-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                {treeQuery.isLoading ? "Cargando…" : `${total} categorías`}
              </p>
              {tree.length > 0 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setExpanded(new Set(allIds))}
                    className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500 underline decoration-ink-300 underline-offset-4 hover:text-ink-900"
                  >
                    Expandir todo
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpanded(new Set())}
                    className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500 underline decoration-ink-300 underline-offset-4 hover:text-ink-900"
                  >
                    Contraer
                  </button>
                </div>
              )}
            </div>
          </div>

          {treeQuery.error && (
            <div className="p-4">
              <Alert>
                No pudimos cargar las categorías:{" "}
                {getApiErrorMessage(treeQuery.error)}
                <button
                  type="button"
                  onClick={() => treeQuery.refetch()}
                  className="ml-2 font-semibold underline underline-offset-2"
                >
                  Reintentar
                </button>
              </Alert>
            </div>
          )}

          {treeQuery.isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-12" />
              ))}
            </div>
          ) : tree.length === 0 ? (
            <EmptyState
              icon={<Layers size={20} />}
              title="Todavía no hay categorías"
              description="Creá la primera categoría para organizar el catálogo. Podés anidar subcategorías."
              action={
                <Button icon={<Plus size={15} />} onClick={openCreate}>
                  Nueva categoría
                </Button>
              }
            />
          ) : (
            <div>
              {tree.map((node) => (
                <CategoryRow
                  key={node.id}
                  node={node}
                  depth={0}
                  expanded={expanded}
                  onToggle={toggleNode}
                  onEdit={openEdit}
                  onDelete={(category) => {
                    setDeleteError("");
                    setDeleting(category);
                  }}
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      <CategoryFormModal
        open={formOpen}
        category={editing}
        tree={tree}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Eliminar categoría"
        description={`¿Seguro que querés eliminar “${deleting?.name ?? ""}”? Solo se puede eliminar si no tiene subcategorías ni artículos asociados.`}
        confirmLabel="Eliminar categoría"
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
