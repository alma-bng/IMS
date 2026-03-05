
export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  supplier: string;
  image: string;
};

export type Sale = {
  id: string;
  productId: string;
  productName: string;
  date: string; // ISO string
  quantity: number;
  totalPrice: number;
  customer: {
    name: string;
    email: string;
    avatar: string;
  };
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
