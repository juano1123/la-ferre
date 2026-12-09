export type UnitOfMeasure =
  | "Unit"
  | "Meter"
  | "Centimeter"
  | "Kilogram"
  | "Gram"
  | "Liter"
  | "Milliliter"
  | "SquareMeter"
  | "CubicMeter"
  | "Package"
  | "Roll"
  | "Other";

export type StockMovementType = "Entry" | "Exit" | "Adjustment";

export type CustomerDocumentType = "CI" | "RUT" | "Other";

export type Currency = "UYU" | "USD";

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  parentId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[];
}

export interface Article {
  id: string;
  sku: string;
  name: string;
  description?: string | null;
  categoryId?: string | null;
  category?: Category | null;
  unitOfMeasure: UnitOfMeasure;
  costPrice: number;
  salePrice: number;
  minStock: number;
  currentStock: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  name: string;
  documentType: CustomerDocumentType;
  documentNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerExitStats {
  totalExits: number;
  totalUnits: number;
  distinctArticles: number;
  lastExitAt?: string | null;
}

export interface CustomerDetail extends Customer {
  stats: CustomerExitStats;
}

export interface StockMovement {
  id: string;
  articleId: string;
  article?: Article | null;
  customerId?: string | null;
  customer?: Customer | null;
  type: StockMovementType;
  quantity: number;
  previousStock: number;
  resultingStock: number;
  reason?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Paginated<T> {
  items: T[];
  count: number;
}

export interface StockBalanceByCategory {
  categoryId?: string | null;
  categoryName?: string | null;
  totalArticles: number;
  totalUnits: number;
  totalValue: number;
}

export interface StockBalance {
  totalArticles: number;
  totalUnits: number;
  totalValue: number;
  byCategory: StockBalanceByCategory[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  permissions: string[];
}

export interface ArticleInput {
  sku: string;
  name: string;
  description?: string;
  categoryId?: string;
  unitOfMeasure: UnitOfMeasure;
  costPrice: number;
  salePrice: number;
  minStock?: number;
}

export type ArticleUpdateInput = Partial<ArticleInput>;

export interface CategoryInput {
  name: string;
  description?: string;
  parentId?: string;
}

export type CategoryUpdateInput = Partial<CategoryInput>;

export interface CustomerInput {
  name: string;
  documentType?: CustomerDocumentType;
  documentNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  notes?: string | null;
}

export type CustomerUpdateInput = Partial<CustomerInput>;

export interface StockMovementInput {
  articleId: string;
  type: StockMovementType;
  quantity: number;
  reason?: string;
  customerId?: string;
}

export interface PageQuery {
  currentPage?: number;
  pageSize?: number;
  search?: string;
}

export interface ArticleQuery extends PageQuery {
  categoryId?: string;
}

export interface StockMovementQuery extends PageQuery {
  articleId?: string;
  type?: StockMovementType;
  customerId?: string;
}
