

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  supplier: string;
  image: string;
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
  notifications?: {
    stockAlerts?: boolean;
    weeklyReports?: boolean;
  };
};

export type Supplier = {
  id: string;
  name: string;
  category: string;
  contactName: string;
  contactEmail: string;
  leadTimeDays: number;
  rating: number;
  status: 'Active' | 'On Hold' | 'Review';
  totalSpent: number;
  createdAt: any;
};

export type PurchaseOrderItem = {
  productId: string;
  productName: string;
  quantity: number;
  cost: number;
}

export type PurchaseOrder = {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: any;
  totalAmount: number;
  status: 'Pending' | 'Shipped' | 'Received' | 'Canceled';
  items: PurchaseOrderItem[];
  userId: string;
  createdAt: any;
};

export type AuditLog = {
  id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  target: {
    type: string;
    id: string;
    displayName: string;
  };
  details: string;
  createdAt: any; // Timestamp
};

export type StoreSettings = {
  storeName: string;
  storeAddress: string;
};

export type StockAdjustment = {
  id: string;
  productId: string;
  productName: string;
  quantityChange: number;
  reason: 'DAMAGED_GOODS' | 'MANUAL_RESTOCK' | 'EXPIRED_REMOVAL' | 'STOCK_COUNT_CORRECTION' | 'INITIAL_STOCK';
  adjustedByUserId: string;
  adjustedByUserName: string;
  reference: string;
  createdAt: any;
};

    
