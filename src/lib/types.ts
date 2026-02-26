export type Product = {
  id: string;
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
};

export type CartItem = {
  product: Product;
  quantity: number;
};
