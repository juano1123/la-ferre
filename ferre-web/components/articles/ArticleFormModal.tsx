import Alert from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { useCurrency } from "@/context/CurrencyContext";
import {
  useCreateArticleMutation,
  useUpdateArticleMutation
} from "@/store/services/ArticleService";
import {
  Article,
  CategoryTreeNode,
  Currency,
  UnitOfMeasure
} from "@/types/api";
import { flattenCategoryTree } from "@/utils/categories";
import { getApiErrorMessage, UNIT_OPTIONS } from "@/utils/format";
import { FormEvent, useEffect, useMemo, useState } from "react";

interface FormState {
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  unitOfMeasure: UnitOfMeasure;
  costPrice: string;
  salePrice: string;
  minStock: string;
  currency: Currency;
}

function toInputValue(value: number): string {
  return Number.isFinite(value) ? String(Math.round(value * 100) / 100) : "";
}

function parseNumber(value: string): number {
  const normalized = value.replace(",", ".").trim();
  if (!normalized) return Number.NaN;
  return Number(normalized);
}

interface ArticleFormModalProps {
  open: boolean;
  article?: Article | null;
  categories: CategoryTreeNode[];
  onClose: () => void;
}

export default function ArticleFormModal({
  open,
  article,
  categories,
  onClose
}: ArticleFormModalProps) {
  const { currency, fromBase, toBase } = useCurrency();
  const [createArticle, createState] = useCreateArticleMutation();
  const [updateArticle, updateState] = useUpdateArticleMutation();

  const [form, setForm] = useState<FormState>({
    sku: "",
    name: "",
    description: "",
    categoryId: "",
    unitOfMeasure: "Unit",
    costPrice: "",
    salePrice: "",
    minStock: "0",
    currency
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");

  const categoryOptions = useMemo(
    () => flattenCategoryTree(categories),
    [categories]
  );
  const isEditing = Boolean(article);
  const saving = createState.isLoading || updateState.isLoading;

  useEffect(() => {
    if (!open) return;
    const formCurrency = currency;
    setErrors({});
    setApiError("");
    setForm({
      sku: article?.sku ?? "",
      name: article?.name ?? "",
      description: article?.description ?? "",
      categoryId: article?.categoryId ?? "",
      unitOfMeasure: article?.unitOfMeasure ?? "Unit",
      costPrice: article
        ? toInputValue(fromBase(article.costPrice, formCurrency))
        : "",
      salePrice: article
        ? toInputValue(fromBase(article.salePrice, formCurrency))
        : "",
      minStock: article ? String(article.minStock) : "0",
      currency: formCurrency
    });
  }, [open, article, currency, fromBase]);

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const switchCurrency = (nextCurrency: Currency) => {
    setForm((current) => {
      if (current.currency === nextCurrency) return current;
      const cost = parseNumber(current.costPrice);
      const sale = parseNumber(current.salePrice);
      return {
        ...current,
        currency: nextCurrency,
        costPrice: Number.isFinite(cost)
          ? toInputValue(fromBase(toBase(cost, current.currency), nextCurrency))
          : current.costPrice,
        salePrice: Number.isFinite(sale)
          ? toInputValue(fromBase(toBase(sale, current.currency), nextCurrency))
          : current.salePrice
      };
    });
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!form.sku.trim()) nextErrors.sku = "El SKU es obligatorio.";
    if (!form.name.trim()) nextErrors.name = "El nombre es obligatorio.";

    const cost = parseNumber(form.costPrice);
    const sale = parseNumber(form.salePrice);
    const minStock = parseNumber(form.minStock);

    if (!Number.isFinite(cost) || cost < 0)
      nextErrors.costPrice = "Ingresá un costo válido.";
    if (!Number.isFinite(sale) || sale < 0)
      nextErrors.salePrice = "Ingresá un precio válido.";
    if (!Number.isFinite(minStock) || minStock < 0)
      nextErrors.minStock = "Ingresá un mínimo válido.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError("");
    if (!validate()) return;

    const body = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      categoryId: form.categoryId || undefined,
      unitOfMeasure: form.unitOfMeasure,
      costPrice:
        Math.round(toBase(parseNumber(form.costPrice), form.currency) * 100) /
        100,
      salePrice:
        Math.round(toBase(parseNumber(form.salePrice), form.currency) * 100) /
        100,
      minStock: Math.round(parseNumber(form.minStock) * 1000) / 1000
    };

    try {
      if (article) {
        await updateArticle({ id: article.id, body }).unwrap();
      } else {
        await createArticle(body).unwrap();
      }
      onClose();
    } catch (error) {
      setApiError(getApiErrorMessage(error, "No pudimos guardar el artículo."));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Editar artículo" : "Nuevo artículo"}
      description={
        isEditing
          ? "Actualizá los datos del artículo. El stock se modifica con movimientos."
          : "Completá los datos para sumar un artículo al catálogo."
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="article-form" loading={saving}>
            {isEditing ? "Guardar cambios" : "Crear artículo"}
          </Button>
        </>
      }
    >
      <form
        id="article-form"
        onSubmit={handleSubmit}
        className="space-y-5"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="SKU" htmlFor="article-sku" required error={errors.sku}>
            <Input
              id="article-sku"
              value={form.sku}
              onChange={(event) => updateField("sku", event.target.value)}
              placeholder="HAM-001"
              invalid={Boolean(errors.sku)}
              maxLength={100}
            />
          </Field>
          <Field
            label="Nombre"
            htmlFor="article-name"
            required
            error={errors.name}
          >
            <Input
              id="article-name"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Martillo de acero 500 g"
              invalid={Boolean(errors.name)}
              maxLength={300}
            />
          </Field>
        </div>

        <Field label="Descripción" htmlFor="article-description">
          <Textarea
            id="article-description"
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            placeholder="Detalles, medidas o material del artículo."
            maxLength={1000}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Categoría" htmlFor="article-category">
            <Select
              id="article-category"
              value={form.categoryId}
              onChange={(event) =>
                updateField("categoryId", event.target.value)
              }
            >
              <option value="">Sin categoría</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {`${"— ".repeat(category.depth)}${category.name}`}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Unidad de medida" htmlFor="article-unit" required>
            <Select
              id="article-unit"
              value={form.unitOfMeasure}
              onChange={(event) =>
                updateField(
                  "unitOfMeasure",
                  event.target.value as UnitOfMeasure
                )
              }
            >
              {UNIT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="border border-ink-200 bg-ink-50 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="field-label">Precios</p>
            <div className="flex border border-ink-300 bg-white p-0.5">
              {(["UYU", "USD"] as Currency[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => switchCurrency(option)}
                  aria-pressed={form.currency === option}
                  className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    form.currency === option
                      ? "bg-ink-900 text-white"
                      : "text-ink-500 hover:text-ink-900"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={`Costo (${form.currency})`}
              htmlFor="article-cost"
              required
              error={errors.costPrice}
            >
              <Input
                id="article-cost"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.costPrice}
                onChange={(event) =>
                  updateField("costPrice", event.target.value)
                }
                invalid={Boolean(errors.costPrice)}
                placeholder="0.00"
              />
            </Field>
            <Field
              label={`Precio de venta (${form.currency})`}
              htmlFor="article-sale"
              required
              error={errors.salePrice}
            >
              <Input
                id="article-sale"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.salePrice}
                onChange={(event) =>
                  updateField("salePrice", event.target.value)
                }
                invalid={Boolean(errors.salePrice)}
                placeholder="0.00"
              />
            </Field>
          </div>
        </div>

        <Field
          label="Stock mínimo"
          htmlFor="article-min-stock"
          error={errors.minStock}
          hint="Se usa para generar la alerta de reposición."
        >
          <Input
            id="article-min-stock"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.001"
            value={form.minStock}
            onChange={(event) => updateField("minStock", event.target.value)}
            invalid={Boolean(errors.minStock)}
          />
        </Field>

        {apiError && <Alert>{apiError}</Alert>}
      </form>
    </Modal>
  );
}
