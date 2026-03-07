
export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  supplier: string;
  image: string;
  variants?: { count: number; options: string; }[];
  createdAt?: any;
  updatedAt?: any;
};

export type Sale = {
  id: string;
  productId: string;
  productName: string;
  date?: string; // Kept for compatibility, but prefer createdAt
  quantity: number;
  totalPrice: number;
  userId: string;
  createdAt: any;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type UserRole = 'super_admin' | 'admin' | 'inventory_manager' | 'cashier' | 'finance';

export type UserProfile = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: any; // Can be Timestamp
  updatedAt: any; // Can be Timestamp
};
