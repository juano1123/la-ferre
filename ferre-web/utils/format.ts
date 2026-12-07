import {
  Article,
  Currency,
  CustomerDocumentType,
  StockMovementType,
  UnitOfMeasure
} from "@/types/api";

const UYU_FORMAT = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "UYU",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const USD_FORMAT = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const NUMBER_FORMAT = new Intl.NumberFormat("es-UY", {
  maximumFractionDigits: 3
});

const DATE_FORMAT = new Intl.DateTimeFormat("es-UY", {
  day: "2-digit",
  month: "short",
  year: "numeric"
});

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("es-UY", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit"
});

export function formatMoney(value: number, currency: Currency = "UYU"): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return currency === "USD"
    ? USD_FORMAT.format(safeValue)
    : UYU_FORMAT.format(safeValue);
}

export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(Number.isFinite(value) ? value : 0);
}

export function formatQuantity(value: number, unit?: UnitOfMeasure): string {
  const base = formatNumber(value);
  return unit ? `${base} ${unitOfMeasureShortLabel(unit)}` : base;
}

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return DATE_FORMAT.format(date);
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return DATE_TIME_FORMAT.format(date);
}

export function formatPercent(value: number): string {
  return `${Math.round(Number.isFinite(value) ? value : 0)}%`;
}

const UNIT_LABELS: Record<UnitOfMeasure, string> = {
  Unit: "Unidad",
  Meter: "Metro",
  Centimeter: "Centímetro",
  Kilogram: "Kilogramo",
  Gram: "Gramo",
  Liter: "Litro",
  Milliliter: "Mililitro",
  SquareMeter: "Metro cuadrado",
  CubicMeter: "Metro cúbico",
  Package: "Paquete",
  Roll: "Rollo",
  Other: "Otra"
};

const UNIT_SHORT_LABELS: Record<UnitOfMeasure, string> = {
  Unit: "u.",
  Meter: "m",
  Centimeter: "cm",
  Kilogram: "kg",
  Gram: "g",
  Liter: "L",
  Milliliter: "ml",
  SquareMeter: "m²",
  CubicMeter: "m³",
  Package: "paq.",
  Roll: "rollo",
  Other: "u."
};

export const UNIT_OPTIONS = (Object.keys(UNIT_LABELS) as UnitOfMeasure[]).map(
  (value) => ({
    value,
    label: UNIT_LABELS[value]
  })
);

export function unitOfMeasureLabel(unit: UnitOfMeasure): string {
  return UNIT_LABELS[unit] ?? unit;
}

export function unitOfMeasureShortLabel(unit: UnitOfMeasure): string {
  return UNIT_SHORT_LABELS[unit] ?? unit;
}

export type BadgeTone =
  "neutral" | "dark" | "success" | "warning" | "danger" | "outline";

export interface StockStatus {
  label: string;
  tone: BadgeTone;
}

export function getStockStatus(
  article: Pick<Article, "currentStock" | "minStock">
): StockStatus {
  if (article.currentStock <= 0) return { label: "Sin stock", tone: "danger" };
  if (article.currentStock <= article.minStock)
    return { label: "Stock bajo", tone: "warning" };
  return { label: "Disponible", tone: "success" };
}

export interface MovementTypeMeta {
  label: string;
  tone: BadgeTone;
  sign: string;
}

export function getMovementTypeMeta(type: StockMovementType): MovementTypeMeta {
  switch (type) {
    case "Entry":
      return { label: "Entrada", tone: "success", sign: "+" };
    case "Exit":
      return { label: "Salida", tone: "danger", sign: "−" };
    case "Adjustment":
      return { label: "Ajuste", tone: "warning", sign: "±" };
    default:
      return { label: type, tone: "neutral", sign: "" };
  }
}

export const MOVEMENT_TYPE_OPTIONS: {
  value: StockMovementType;
  label: string;
}[] = [
  { value: "Entry", label: "Entrada" },
  { value: "Exit", label: "Salida" },
  { value: "Adjustment", label: "Ajuste" }
];

const CUSTOMER_DOCUMENT_TYPE_LABELS: Record<CustomerDocumentType, string> = {
  CI: "CI",
  RUT: "RUT",
  Other: "Otro"
};

export const CUSTOMER_DOCUMENT_TYPE_OPTIONS = (
  Object.keys(CUSTOMER_DOCUMENT_TYPE_LABELS) as CustomerDocumentType[]
).map((value) => ({
  value,
  label: CUSTOMER_DOCUMENT_TYPE_LABELS[value]
}));

export function formatCustomerDocument(
  documentType: CustomerDocumentType,
  documentNumber?: string | null
): string {
  if (!documentNumber) return "—";
  return `${CUSTOMER_DOCUMENT_TYPE_LABELS[documentType] ?? documentType} ${documentNumber}`;
}

export function getInitials(
  firstName?: string,
  lastName?: string,
  email?: string
): string {
  const fromName = [firstName, lastName]
    .filter(Boolean)
    .map((part) => part?.trim().charAt(0) ?? "")
    .join("");
  if (fromName) return fromName.toUpperCase();
  return (email ?? "?").charAt(0).toUpperCase();
}

interface ApiErrorShape {
  data?: unknown;
  message?: string;
  status?: number | string;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Ocurrió un error inesperado."
): string {
  if (!error || typeof error !== "object") return fallback;

  const apiError = error as ApiErrorShape;
  if (apiError.status === 401)
    return "Tu sesión expiró. Volvé a iniciar sesión.";
  if (apiError.status === 403)
    return "No tenés permisos para realizar esta acción.";

  const data = apiError.data;
  if (typeof data === "string" && data.trim()) return data;

  if (data && typeof data === "object") {
    const message = (data as { message?: unknown }).message;
    if (Array.isArray(message)) return message.join(" ");
    if (typeof message === "string" && message.trim()) return message;
  }

  if (
    typeof apiError.message === "string" &&
    apiError.message.trim() &&
    apiError.message !== "FETCH_ERROR"
  ) {
    return apiError.message;
  }

  return fallback;
}
