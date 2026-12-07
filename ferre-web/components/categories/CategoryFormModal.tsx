import Alert from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation
} from "@/store/services/CategoryService";
import { Category, CategoryTreeNode } from "@/types/api";
import { flattenCategoryTree } from "@/utils/categories";
import { getApiErrorMessage } from "@/utils/format";
import { FormEvent, useEffect, useMemo, useState } from "react";

function collectCategoryIds(node: CategoryTreeNode): string[] {
  return [node.id, ...node.children.flatMap(collectCategoryIds)];
}

function findCategoryNode(
  nodes: CategoryTreeNode[],
  id: string
): CategoryTreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findCategoryNode(node.children, id);
    if (found) return found;
  }
  return undefined;
}

interface CategoryFormModalProps {
  open: boolean;
  category?: Category | null;
  tree: CategoryTreeNode[];
  onClose: () => void;
}

export default function CategoryFormModal({
  open,
  category,
  tree,
  onClose
}: CategoryFormModalProps) {
  const [createCategory, createState] = useCreateCategoryMutation();
  const [updateCategory, updateState] = useUpdateCategoryMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");

  const isEditing = Boolean(category);
  const saving = createState.isLoading || updateState.isLoading;

  useEffect(() => {
    if (!open) return;
    setName(category?.name ?? "");
    setDescription(category?.description ?? "");
    setParentId(category?.parentId ?? "");
    setErrors({});
    setApiError("");
  }, [open, category]);

  const parentOptions = useMemo(() => {
    const all = flattenCategoryTree(tree);
    if (!category) return all;

    const node = findCategoryNode(tree, category.id);
    const blocked = node
      ? new Set(collectCategoryIds(node))
      : new Set([category.id]);
    return all.filter((option) => !blocked.has(option.id));
  }, [tree, category]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError("");

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "El nombre es obligatorio.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body = {
      name: name.trim(),
      description: description.trim() || undefined,
      parentId: parentId || undefined
    };

    try {
      if (category) {
        await updateCategory({ id: category.id, body }).unwrap();
      } else {
        await createCategory(body).unwrap();
      }
      onClose();
    } catch (error) {
      setApiError(
        getApiErrorMessage(error, "No pudimos guardar la categoría.")
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Editar categoría" : "Nueva categoría"}
      description={
        isEditing
          ? "Actualizá el nombre, la descripción o el nivel de la categoría."
          : "Las categorías pueden anidarse para organizar mejor el catálogo."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="category-form" loading={saving}>
            {isEditing ? "Guardar cambios" : "Crear categoría"}
          </Button>
        </>
      }
    >
      <form
        id="category-form"
        onSubmit={handleSubmit}
        className="space-y-5"
        noValidate
      >
        <Field
          label="Nombre"
          htmlFor="category-name"
          required
          error={errors.name}
        >
          <Input
            id="category-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Herramientas manuales"
            invalid={Boolean(errors.name)}
            maxLength={300}
          />
        </Field>

        <Field label="Descripción" htmlFor="category-description">
          <Textarea
            id="category-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Para qué se usa esta categoría."
            maxLength={500}
          />
        </Field>

        <Field
          label="Categoría padre"
          htmlFor="category-parent"
          hint="Dejalo vacío para crear una categoría raíz."
        >
          <Select
            id="category-parent"
            value={parentId}
            onChange={(event) => setParentId(event.target.value)}
          >
            <option value="">Sin categoría padre</option>
            {parentOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {`${"— ".repeat(option.depth)}${option.name}`}
              </option>
            ))}
          </Select>
        </Field>

        {apiError && <Alert>{apiError}</Alert>}
      </form>
    </Modal>
  );
}
