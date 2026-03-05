
"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { products } from "@/lib/data";
import type { CartItem, Product } from "@/lib/types";
import Image from "next/image";
import { Separator } from '@/components/ui/separator';
import { PlusCircle, MinusCircle, X, ShoppingCart } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export default function POSPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast } = useToast();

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

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const tax = cartSubtotal * 0.08;
  const cartTotal = cartSubtotal + tax;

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
      title: "Checkout Successful",
      description: `Charged KES ${cartTotal.toFixed(2)}.`,
    });
    setCart([]);
  };

  return (
    <div className="flex-1 p-4 md:p-6 grid md:grid-cols-3 gap-6">
      {/* Product Grid */}
      <div className="md:col-span-2">
        <h2 className="text-3xl font-bold tracking-tight mb-6">Point of Sale</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {products.map(product => (
            <Card key={product.id} className="overflow-hidden flex flex-col">
              <CardHeader className="p-0">
                <Image src={product.image} alt={product.name} width={200} height={200} className="w-full h-auto aspect-square object-cover"/>
              </CardHeader>
              <CardContent className="p-3 flex-1">
                <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                <p className="text-xs text-muted-foreground">KES {product.price.toFixed(2)}</p>
              </CardContent>
              <CardFooter className="p-2">
                <Button size="sm" className="w-full" onClick={() => addToCart(product)}>Add to Cart</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* Cart */}
      <Card className="md:col-span-1 flex flex-col h-fit sticky top-20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <span>Cart</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 space-y-4 overflow-y-auto">
          {cart.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Your cart is empty.</p>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="flex items-center gap-4">
                <Image src={item.product.image} alt={item.product.name} width={48} height={48} className="rounded-md" />
                <div className="flex-1">
                  <p className="font-semibold text-sm truncate">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">KES {item.product.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                    <MinusCircle className="h-4 w-4" />
                  </Button>
                  <span>{item.quantity}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                    <PlusCircle className="h-4 w-4" />
                  </Button>
                </div>
                 <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeFromCart(item.product.id)}>
                    <X className="h-4 w-4" />
                  </Button>
              </div>
            ))
          )}
        </CardContent>
        {cart.length > 0 && (
          <CardFooter className="flex flex-col gap-2 border-t pt-4">
            <div className="w-full flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>KES {cartSubtotal.toFixed(2)}</span>
            </div>
            <div className="w-full flex justify-between text-sm">
              <span className="text-muted-foreground">Tax (8%)</span>
              <span>KES {tax.toFixed(2)}</span>
            </div>
            <Separator className="my-2"/>
            <div className="w-full flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>KES {cartTotal.toFixed(2)}</span>
            </div>
            <Button className="w-full mt-4" onClick={handleCheckout}>Checkout</Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
