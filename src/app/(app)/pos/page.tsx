
"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { products } from "@/lib/data";
import type { CartItem, Product } from "@/lib/types";
import Image from "next/image";
import { Separator } from '@/components/ui/separator';
import { Plus, Minus, Trash2, Search, Filter, ScanLine, CreditCard, Smartphone, HandCoins } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

const categories = ["All Items", "Electronics", "Accessories", "Office Supplies", "Peripherals", "Gaming", "Audio", "Displays"];
type PaymentMethod = 'CASH' | 'CARD' | 'M-PESA' | 'AIRTEL MONEY';


export default function POSPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');

  const addToCart = (product: Product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item => item.product.id === productId ? { ...item, quantity } : item));
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  }

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const tax = cartSubtotal * 0.16; // 16% VAT
  const discount = 0; // Placeholder
  const cartTotal = cartSubtotal + tax - discount;

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast({
        variant: "destructive",
        title: "Empty Cart",
        description: "Please add items to the cart before checkout.",
      });
      return;
    }
    toast({
      title: "Transaction Complete",
      description: `Charged KES ${cartTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} via ${paymentMethod}.`,
    });
    setCart([]);
  };

  const filteredProducts = products.filter(p => {
    const categoryMatch = activeCategory === 'All Items' || p.category === activeCategory;
    const searchMatch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const getStockBadge = (stock: number) => {
    if (stock <= 0) return <Badge variant="destructive" className="absolute top-2 left-2">OUT OF STOCK</Badge>;
    if (stock < 50) return <Badge variant="secondary" className="absolute top-2 left-2 bg-yellow-500 text-black">LOW STOCK</Badge>;
    return <Badge className="absolute top-2 left-2 bg-green-600">IN STOCK</Badge>;
  }

  return (
    <div className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 bg-muted/20">
      {/* Cart */}
      <Card className="lg:col-span-1 flex flex-col h-fit sticky top-20 lg:order-last">
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Current Order</CardTitle>
          <Button variant="link" className="text-destructive h-auto p-0" onClick={clearCart}>CLEAR ALL</Button>
        </CardHeader>
        <CardContent className="flex-1 space-y-4 overflow-y-auto max-h-[30vh]">
          {cart.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Your cart is empty.</p>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="flex items-center gap-3">
                <Image src={item.product.image} alt={item.product.name} width={40} height={40} className="rounded-md" />
                <div className="flex-1">
                  <p className="font-medium text-sm truncate">{item.product.name}</p>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="text-sm">{item.quantity}</span>
                    <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="text-right">
                    <p className="font-semibold text-sm">KES {(item.product.price * item.quantity).toLocaleString()}</p>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(item.product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-2 border-t p-4">
            <div className="flex gap-2 w-full">
                <Input placeholder="Promo code" className="flex-grow" />
                <Button variant="outline">Apply</Button>
            </div>
            <Separator className="my-2"/>
            <div className="w-full space-y-1 text-sm">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>KES {cartSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax (16% VAT)</span>
                    <span>KES {tax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Discount</span>
                    <span className="text-chart-2">-KES {discount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
            </div>
            <Separator className="my-2"/>
            <div className="w-full flex justify-between font-bold text-lg">
              <span>Total Payable</span>
              <span>KES {cartTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
             <Separator className="my-2"/>
             <div>
                <h4 className="text-sm font-medium mb-2 text-muted-foreground">PAYMENT METHOD</h4>
                <div className="grid grid-cols-2 gap-2">
                    <Button variant={paymentMethod === 'CASH' ? 'default' : 'outline'} onClick={() => setPaymentMethod('CASH')}> <HandCoins className="mr-2"/>CASH</Button>
                    <Button variant={paymentMethod === 'CARD' ? 'default' : 'outline'} onClick={() => setPaymentMethod('CARD')}> <CreditCard className="mr-2"/>CARD</Button>
                    <Button variant={paymentMethod === 'M-PESA' ? 'default' : 'outline'} onClick={() => setPaymentMethod('M-PESA')}> <Smartphone className="mr-2"/>M-PESA</Button>
                    <Button variant={paymentMethod === 'AIRTEL MONEY' ? 'default' : 'outline'} onClick={() => setPaymentMethod('AIRTEL MONEY')}> <Smartphone className="mr-2"/>AIRTEL MONEY</Button>
                </div>
             </div>

            <Button className="w-full mt-4" size="lg" onClick={handleCheckout} disabled={cart.length === 0}>Complete Transaction</Button>
        </CardFooter>
      </Card>
      {/* Product Grid */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardContent className="p-4 flex flex-wrap items-center gap-4">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search products by name or SKU..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button variant="outline"><Filter className="mr-2 h-4 w-4"/> Filter</Button>
                <Button><ScanLine className="mr-2 h-4 w-4"/> Scan Item</Button>
              </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <Button key={cat} variant={activeCategory === cat ? 'default' : 'outline'} onClick={() => setActiveCategory(cat)}>{cat}</Button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map(product => (
              <Card key={product.id} className="overflow-hidden flex flex-col group cursor-pointer" onClick={() => addToCart(product)}>
                <div className="relative">
                  {getStockBadge(product.stock)}
                  <Image src={product.image} alt={product.name} width={200} height={200} className="w-full h-auto aspect-square object-cover"/>
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Plus className="h-10 w-10 text-white"/>
                  </div>
                </div>
                <CardContent className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                    <h3 className="font-semibold text-sm truncate leading-tight">{product.name}</h3>
                  </div>
                  <p className="text-base font-bold text-primary mt-1">KES {product.price.toLocaleString()}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
