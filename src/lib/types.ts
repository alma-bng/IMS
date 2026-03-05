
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
