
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

export type SaleItem = {
    productId: string;
    productName: string;
    quantity: number;
    price: number; // price per unit
}

export type Sale = {
  id: string;
  items: SaleItem[];
  productIds: string[];
  subtotal: number;
  vat: number;
  totalPrice: number;
  paymentMethod: string;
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
