export interface User {
  id: number;
  email: string;
  createdAt?: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  category?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItem {
  id: number;
  orderId?: number;
  productId: number;
  quantity: number;
  priceAtPurchase: number;
  product?: Product;
}

export interface Order {
  id: number;
  userId: number;
  total: number;
  status: string;
  createdAt?: string;
  items?: OrderItem[];
  user?: User;
}

export interface LoginResponse {
  token: string;
}

export interface ProductListResponse {
  page: number;
  limit: number;
  total: number;
  items: Product[];
}
