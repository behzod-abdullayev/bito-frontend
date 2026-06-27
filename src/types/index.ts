export type UserRole = 'admin' | 'cashier';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  tenantId: string;
}

export interface Product {
  _id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category: string;
  // costPrice is intentionally absent — backend never returns it to cashiers
}

// Admin product-management view — unlike Product, this DOES include costPrice
// and isActive, because it's only ever fetched from /admin/products, which is
// gated server-side by requireRole('admin'). `category` is the raw Category
// _id (for preselecting the edit form), `categoryName` is the resolved name
// (for display in the table).
export interface AdminProduct {
  _id: string;
  name: string;
  sku: string;
  price: number;
  costPrice: number;
  stock: number;
  category: string | null;
  categoryName: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface ProductFormInput {
  name: string;
  sku: string;
  price: number;
  costPrice: number;
  stock: number;
  category?: string; // Category _id selected in the dropdown
}

export interface Category {
  _id: string;
  name: string;
  createdAt?: string;
}

export interface CategoryWithCount extends Category {
  productCount: number;
}

// passwordHash is never present — the backend's User schema marks it
// select:false, so plain reads never return it in the first place.
export interface AdminUser {
  _id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface CreateUserInput {
  email: string;
  password: string;
  role: UserRole;
}

export interface CartItem {
  productId: string;
  name: string;
  displayPrice: number; // For display only — NEVER sent to server as the price field
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number; // Server-verified price — what to show on the receipt
  lineTotal: number;
  // costPrice is intentionally absent from this interface
}

export type OrderStatus = 'pending_payment' | 'paid' | 'failed' | 'refunded' | 'cancelled';

export interface Order {
  _id: string;
  status: OrderStatus;
  items: OrderItem[];
  grandTotal: number;
  createdAt: string;
}

export interface TopProduct {
  productId: string;
  name: string;
  totalQuantity: number;
  totalRevenue: number;
  totalMargin: number; // Admin-only field
}

export interface SalesReport {
  topProducts: TopProduct[];
  totalRevenue: number;
  totalMargin: number; // Admin-only field
  from: string;
  to: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}
