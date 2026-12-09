import ArticleAutocomplete from "@/components/articles/ArticleAutocomplete";
import Alert from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { useCreateStockMovementMutation } from "@/store/services/StockMovementService";
import { Article, Customer, StockMovementType } from "@/types/api";
import {
  formatCustomerDocument,
  formatQuantity,
  getApiErrorMessage,
  MOVEMENT_TYPE_OPTIONS
} from "@/utils/format";
import { FormEvent, useEffect, useState } from "react";

interface MovementFormModalProps {
  open: boolean;
  customers: Customer[];
  defaultType?: StockMovementType;
  defaultCustomerId?: string;
  onClose: () => void;
}

export default function MovementFormModal({
  open,
  customers,
  defaultType,
  defaultCustomerId,
  onClose
}: MovementFormModalProps) {
  const [createMovement, createState] = useCreateStockMovementMutation();

  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [type, setType] = useState<StockMovementType>("Entry");
  const [quantity, setQuantity] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (!open) return;
    const initialType = defaultType ?? "Entry";
    setSelectedArticle(null);
    setType(initialType);
    setQuantity("");
    setCustomerId(initialType === "Exit" ? (defaultCustomerId ?? "") : "");
    setReason("");
    setErrors({});
    setApiError("");
  }, [open, defaultType, defaultCustomerId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError("");

    const nextErrors: Record<string, string> = {};
    const parsedQuantity = Number(quantity.replace(",", "."));

    if (!selectedArticle) nextErrors.articleId = "Elegí un artículo.";
    if (!quantity.trim() || !Number.isFinite(parsedQuantity)) {
      nextErrors.quantity = "Ingresá una cantidad válida.";
    } else if (type !== "Adjustment" && parsedQuantity <= 0) {
      nextErrors.quantity = "La cantidad debe ser mayor a cero.";
    } else if (type === "Adjustment" && parsedQuantity === 0) {
      nextErrors.quantity = "El ajuste no puede ser cero.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !selectedArticle) return;

    try {
      await createMovement({
        articleId: selectedArticle.id,
        type,
        quantity: parsedQuantity,
        customerId: type === "Exit" ? customerId || undefined : undefined,
        reason: reason.trim() || undefined
      }).unwrap();
      onClose();
    } catch (error) {
      setApiError(
        getApiErrorMessage(error, "No pudimos registrar el movimiento.")
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Registrar movimiento"
      description="Sumá una entrada, una salida o ajustá el stock de un artículo."
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={createState.isLoading}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="movement-form"
            loading={createState.isLoading}
          >
            Registrar movimiento
          </Button>
        </>
      }
    >
      <form
        id="movement-form"
        onSubmit={handleSubmit}
        className="space-y-5"
        noValidate
      >
        <Field
          label="Artículo"
          htmlFor="movement-article"
          required
          error={errors.articleId}
        >
          <ArticleAutocomplete
            id="movement-article"
            value={selectedArticle}
            onChange={(article) => {
              setSelectedArticle(article);
              setErrors((current) => {
                if (!current.articleId) return current;
                const next = { ...current };
                delete next.articleId;
                return next;
              });
            }}
            invalid={Boolean(errors.articleId)}
            ariaLabel="Artículo"
          />
        </Field>

        {selectedArticle && (
          <div className="flex items-center justify-between border border-ink-200 bg-ink-50 px-4 py-3 text-xs">
            <span className="text-ink-500">Stock actual</span>
            <span className="font-semibold text-ink-900">
              {formatQuantity(
                selectedArticle.currentStock,
                selectedArticle.unitOfMeasure
              )}
            </span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tipo" htmlFor="movement-type" required>
            <Select
              id="movement-type"
              value={type}
              onChange={(event) => {
                const nextType = event.target.value as StockMovementType;
                setType(nextType);
                if (nextType !== "Exit") setCustomerId("");
              }}
            >
              {MOVEMENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Cantidad"
            htmlFor="movement-quantity"
            required
            error={errors.quantity}
            hint={
              type === "Adjustment"
                ? "Usá valores positivos o negativos según corresponda."
                : "Se aplica como cantidad positiva."
            }
          >
            <Input
              id="movement-quantity"
              type="number"
              inputMode="decimal"
              step="0.001"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              invalid={Boolean(errors.quantity)}
              placeholder="0"
            />
          </Field>
        </div>

        {type === "Exit" && (
          <Field
            label="Cliente"
            htmlFor="movement-customer"
            hint={
              customers.length === 0
                ? "No hay clientes cargados todavía."
                : "Opcional. Queda registrado en el historial de la salida."
            }
          >
            <Select
              id="movement-customer"
              value={customerId}
              onChange={(event) => setCustomerId(event.target.value)}
            >
              <option value="">Sin cliente</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                  {customer.documentNumber
                    ? ` · ${formatCustomerDocument(
                        customer.documentType,
                        customer.documentNumber
                      )}`
                    : ""}
                </option>
              ))}
            </Select>
          </Field>
        )}

        <Field label="Motivo" htmlFor="movement-reason">
          <Textarea
            id="movement-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Compra a proveedor, venta, corrección de inventario…"
            maxLength={500}
          />
        </Field>

        {apiError && <Alert>{apiError}</Alert>}
      </form>
    </Modal>
  );
}
