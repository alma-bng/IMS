"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { CartItem, Product } from "@/lib/types";
import Image from "next/image";
import { Separator } from '@/components/ui/separator';
import { Plus, Minus, Trash2, Search, Filter, ScanLine, CreditCard, Smartphone, HandCoins, ShoppingCart, Printer, CheckCircle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking, useAuth } from "@/firebase";
import { collection, doc, serverTimestamp, increment } from "firebase/firestore";
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const categories = ["All Items", "Electronics", "Accessories", "Office Supplies", "Peripherals", "Gaming", "Audio", "Displays"];
type PaymentMethod = 'CASH' | 'CARD' | 'M-PESA' | 'AIRTEL MONEY';

const getImageHint = (imageUrl: string) => {
    const image = PlaceHolderImages.find(p => p.imageUrl === imageUrl);
    return image ? image.imageHint : 'product';
};

export default function POSPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastCompletedOrder, setLastCompletedOrder] = useState<{ cart: CartItem[], total: number, paymentMethod: PaymentMethod } | null>(null);

  const firestore = useFirestore();
  const { user } = useAuth();

  const productsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);

  const { data: products, isLoading: productsLoading } = useCollection<Product>(productsRef);

  const addToCart = (product: Product) => {
    if (product.stock === 0) {
        toast({
            variant: "destructive",
            title: "Out of Stock",
            description: `${product.name} is currently unavailable.`,
        });
        return;
    }
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
            toast({
                variant: "destructive",
                title: "Stock Limit Reached",
                description: `You cannot add more ${product.name} than is available in stock.`,
            });
            return prevCart;
        }
        return prevCart.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    const productInCart = cart.find(item => item.product.id === productId);
    if (!productInCart) return;

    const productStock = productInCart.product.stock;

    if (quantity > productStock) {
        toast({
            variant: "destructive",
            title: "Stock Limit Reached",
            description: `Only ${productStock} units of ${productInCart.product.name} are available.`,
        });
        setCart(cart.map(item => item.product.id === productId ? { ...item, quantity: productStock } : item));
        return;
    }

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
    if (cart.length === 0 || !firestore || !user) {
      toast({
        variant: "destructive",
        title: "Empty Cart",
        description: "Please add items to the cart before checkout.",
      });
      return;
    }

    const salesCollectionRef = collection(firestore, "sales");

    // Process each item in the cart
    cart.forEach(item => {
      // 1. Create a sale document
      const saleData = {
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        totalPrice: item.product.price * item.quantity,
        userId: user.uid,
        createdAt: serverTimestamp(),
      };
      addDocumentNonBlocking(salesCollectionRef, saleData);

      // 2. Decrement product stock
      const productDocRef = doc(firestore, "products", item.product.id);
      updateDocumentNonBlocking(productDocRef, {
        stock: increment(-item.quantity)
      });
    });

    setLastCompletedOrder({
      cart: [...cart],
      total: cartTotal,
      paymentMethod: paymentMethod,
    });
    setIsCheckoutOpen(true);
    setCart([]);
  };

  const handlePrintReceipt = () => {
    toast({
        title: "Printing Receipt...",
        description: "This is a placeholder for a real print action.",
    });
  }
  
  const handleNewSale = () => {
      setIsCheckoutOpen(false);
      setLastCompletedOrder(null);
  }

  const filteredProducts = (products || []).filter(p => {
    const categoryMatch = activeCategory === 'All Items' || p.category === activeCategory;
    const searchMatch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const getStockBadge = (stock: number) => {
    if (stock <= 0) return <Badge variant="destructive" className="absolute top-2 left-2 shadow-md">OUT OF STOCK</Badge>;
    if (stock < 10) return <Badge variant="secondary" className="absolute top-2 left-2 bg-amber-500 text-black shadow-md border-amber-600">LOW STOCK</Badge>;
    return <Badge className="absolute top-2 left-2 bg-green-600 border-green-700 shadow-md">IN STOCK</Badge>;
  }

  return (
    <>
    <div className="flex h-full flex-col">
      <header className="sticky top-16 lg:top-0 z-10 flex h-auto min-h-16 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur-sm sm:px-6 flex-wrap">
        <h1 className="text-xl font-semibold md:text-2xl whitespace-nowrap">Point of Sale Terminal</h1>
        <div className="relative ml-auto flex-1 md:grow-0">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search products by name or SKU..."
            className="w-full rounded-lg bg-muted pl-8 md:w-[200px] lg:w-[320px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" size="sm" className="h-9 gap-1">
          <Filter className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Filter</span>
        </Button>
        <Button size="sm" className="h-9 gap-1">
          <ScanLine className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Scan Item</span>
        </Button>
      </header>

      <main className="flex flex-1 flex-col gap-4 p-4 sm:px-6 sm:py-4 md:gap-8 lg:flex-row">
        {/* Product Grid */}
        <div className="grid flex-1 items-start gap-4 md:gap-8">
          <div className="w-full overflow-x-auto pb-2 -mb-2">
            <div className="flex gap-2 flex-nowrap">
              {categories.map(cat => (
                <Button key={cat} variant={activeCategory === cat ? 'default' : 'outline'} onClick={() => setActiveCategory(cat)} className="shrink-0">{cat}</Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {productsLoading ? (
              [...Array(10)].map((_, i) => (
                  <Card key={i} className="overflow-hidden flex flex-col">
                      <Skeleton className="w-full h-auto aspect-square"/>
                      <CardContent className="p-3 flex-1 flex flex-col justify-between">
                          <Skeleton className="h-4 w-3/4 mb-1" />
                          <Skeleton className="h-3 w-1/2" />
                          <Skeleton className="h-5 w-1/3 mt-2" />
                      </CardContent>
                  </Card>
              ))
            ) : (
              filteredProducts.map(product => (
                <Card 
                  key={product.id} 
                  className={`overflow-hidden flex flex-col group transition-all duration-200 hover:shadow-lg hover:-translate-y-1 ${product.stock > 0 ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'}`} 
                  onClick={() => product.stock > 0 && addToCart(product)}
                >
                  <div className="relative">
                    {getStockBadge(product.stock)}
                    <Image src={product.image} alt={product.name} width={200} height={200} className="w-full h-auto aspect-square object-cover" data-ai-hint={getImageHint(product.image)} />
                    {product.stock > 0 && (
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Plus className="h-10 w-10 text-white"/>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-sm leading-tight line-clamp-2">{product.name}</h3>
                      <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                    </div>
                    <p className="text-base font-bold text-primary mt-2">KES {product.price.toLocaleString()}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Cart */}
        <div className="sticky top-32 h-fit lg:max-w-md xl:max-w-lg w-full">
            <Card className="flex flex-col">
                <CardHeader className="flex flex-row justify-between items-center p-4">
                <CardTitle className="text-lg">Current Order</CardTitle>
                <Button variant="link" className="text-destructive h-auto p-0" onClick={clearCart} disabled={cart.length === 0}>CLEAR ALL</Button>
                </CardHeader>
                <CardContent className="p-4 pt-0 flex-1 space-y-4 overflow-y-auto max-h-[calc(100vh-500px)] lg:max-h-[calc(100vh-450px)]">
                {cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-8">
                        <ShoppingCart className="h-12 w-12 mb-4" />
                        <p className="font-medium">Your cart is empty.</p>
                        <p className="text-sm">Click on a product to add it to the order.</p>
                    </div>
                ) : (
                    cart.map(item => (
                    <div key={item.product.id} className="flex items-center gap-4">
                        <Image src={item.product.image} alt={item.product.name} width={56} height={56} className="rounded-lg object-cover" data-ai-hint={getImageHint(item.product.image)} />
                        <div className="flex-1">
                        <p className="font-medium text-sm line-clamp-1">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">KES {item.product.price.toLocaleString()}</p>
                        <div className="flex items-center gap-2 mt-1">
                            <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                                <Minus className="h-3 w-3" />
                            </Button>
                            <span className="text-sm w-4 text-center">{item.quantity}</span>
                            <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                                <Plus className="h-3 w-3" />
                            </Button>
                        </div>
                        </div>
                        <div className="text-right">
                            <p className="font-semibold text-sm">KES {(item.product.price * item.quantity).toLocaleString()}</p>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive mt-1" onClick={() => removeFromCart(item.product.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                    ))
                )}
                </CardContent>
                <CardFooter className="flex flex-col gap-3 border-t p-4">
                    <div className="flex gap-2 w-full">
                        <Input placeholder="Promo code" className="flex-grow" />
                        <Button variant="outline">Apply</Button>
                    </div>
                    <Separator className="my-1"/>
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
                    <Separator className="my-1"/>
                    <div className="w-full flex justify-between font-bold text-lg">
                    <span>Total Payable</span>
                    <span>KES {cartTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <Separator className="my-1"/>
                    <div>
                        <h4 className="text-sm font-medium mb-2 text-muted-foreground">PAYMENT METHOD</h4>
                        <div className="grid grid-cols-2 gap-2">
                            <Button variant={paymentMethod === 'CASH' ? 'default' : 'outline'} onClick={() => setPaymentMethod('CASH')}> <HandCoins className="mr-2 h-4 w-4"/>CASH</Button>
                            <Button variant={paymentMethod === 'CARD' ? 'default' : 'outline'} onClick={() => setPaymentMethod('CARD')}> <CreditCard className="mr-2 h-4 w-4"/>CARD</Button>
                            <Button variant={paymentMethod === 'M-PESA' ? 'default' : 'outline'} onClick={() => setPaymentMethod('M-PESA')}> <Smartphone className="mr-2 h-4 w-4"/>M-PESA</Button>
                            <Button variant={paymentMethod === 'AIRTEL MONEY' ? 'default' : 'outline'} onClick={() => setPaymentMethod('AIRTEL MONEY')}> <Smartphone className="mr-2 h-4 w-4"/>AIRTEL MONEY</Button>
                        </div>
                    </div>

                    <Button className="w-full mt-2" size="lg" onClick={handleCheckout} disabled={cart.length === 0}>Complete Transaction</Button>
                </CardFooter>
            </Card>
        </div>
      </main>
    </div>
    <Dialog open={isCheckoutOpen} onOpenChange={(open) => { if (!open) handleNewSale() }}>
        <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <div className="flex flex-col items-center text-center">
                <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
                <DialogTitle className="text-2xl">Transaction Successful</DialogTitle>
                <DialogDescription className="mt-2">
                    Your sale has been processed.
                </DialogDescription>
            </div>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="bg-muted rounded-lg p-4 text-center">
                <p className="text-sm text-muted-foreground">TOTAL CHARGED</p>
                <p className="text-4xl font-bold text-primary">KES {lastCompletedOrder?.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <p className="text-sm text-muted-foreground mt-1">Paid via {lastCompletedOrder?.paymentMethod}</p>
            </div>
          </div>
          <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
            <Button variant="outline" onClick={handlePrintReceipt}>
                <Printer className="mr-2 h-4 w-4" />
                Print Receipt
            </Button>
            <Button onClick={handleNewSale}>
                <Plus className="mr-2 h-4 w-4" />
                New Sale
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
