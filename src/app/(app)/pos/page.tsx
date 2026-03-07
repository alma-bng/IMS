"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { CartItem, Product } from "@/lib/types";
import Image from "next/image";
import { Separator } from '@/components/ui/separator';
import { Plus, Minus, Trash2, Search, ScanLine, CreditCard, HandCoins, Printer, CheckCircle, X, GripVertical } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from "@/firebase";
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type PaymentMethod = 'CASH' | 'CARD' | 'SCAN';

// MOCK DATA for products to add to cart
const mockProducts: Product[] = [
    { id: 'prod-1', name: 'Lumera Facewash', sku: '1235667', price: 10.00, stock: 345, image: 'https://picsum.photos/seed/face/200', category: 'Health' },
    { id: 'prod-2', name: 'Aci Pure Premium Rice', sku: '1235667', price: 150.00, stock: 345, image: 'https://picsum.photos/seed/rice/200', category: 'Food' },
    { id: 'prod-3', name: 'EcoClean Detergent', sku: '9876543', price: 25.00, stock: 200, image: 'https://picsum.photos/seed/detergent/200', category: 'Home' },
    { id: 'prod-4', name: 'FreshBrew Coffee', sku: '4567890', price: 75.00, stock: 150, image: 'https://picsum.photos/seed/coffee/200', category: 'Food' },
];

export default function POSPage() {
  const [cart, setCart] = useState<CartItem[]>([
      { product: mockProducts[0], quantity: 3 },
      { product: mockProducts[1], quantity: 10 },
      { product: mockProducts[2], quantity: 3 },
      { product: mockProducts[3], quantity: 2 },
  ]);
  const { toast } = useToast();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastCompletedOrder, setLastCompletedOrder] = useState<{ cart: CartItem[], total: number, paymentMethod: PaymentMethod } | null>(null);

  const { user } = useAuth();
  
  const updateQuantity = (productId: string, newQuantity: number) => {
    const itemInCart = cart.find(item => item.product.id === productId);
    if (!itemInCart) return;

    if (newQuantity > itemInCart.product.stock) {
        toast({ variant: 'destructive', title: `Only ${itemInCart.product.stock} in stock!` });
        return;
    }

    if (newQuantity <= 0) {
        setCart(currentCart => currentCart.filter(item => item.product.id !== productId));
    } else {
        setCart(currentCart => currentCart.map(item => item.product.id === productId ? { ...item, quantity: newQuantity } : item));
    }
  };

  const clearCart = () => setCart([]);

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const tax = cartSubtotal * 0.05;
  const discount = 338.00;
  const total = cartSubtotal + tax;
  const totalPayable = total - discount;

  const handleCheckout = () => {
    if (cart.length === 0 || !user) {
      toast({ variant: "destructive", title: "Empty Cart" });
      return;
    }
    setLastCompletedOrder({
      cart: [...cart],
      total: totalPayable,
      paymentMethod: paymentMethod,
    });
    setIsCheckoutOpen(true);
    setCart([]);
  };
  
  const handleNewSale = () => {
      setIsCheckoutOpen(false);
      setLastCompletedOrder(null);
  }

  return (
    <>
      <div className="flex h-full flex-col bg-muted/40">
        <header className="sticky top-16 lg:top-0 z-10 flex h-auto min-h-16 items-center gap-4 border-b bg-background px-4 sm:px-6 flex-wrap">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by product name, barcode, SKU"
              className="w-full rounded-lg bg-muted pl-8 md:w-full"
            />
          </div>
          <Button variant="outline" size="lg" className="h-10 gap-2">
            <GripVertical className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="lg" className="h-10 gap-2">
            <ScanLine className="h-4 w-4" />
            <span>Scan Barcode</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className='h-10 gap-2'>
                    <Avatar className='w-6 h-6'>
                        <AvatarImage src='https://picsum.photos/seed/biller/40/40' />
                        <AvatarFallback>JP</AvatarFallback>
                    </Avatar>
                    <span>James Potter</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem>John Kamau</DropdownMenuItem>
                <DropdownMenuItem>Sarah Otieno</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 sm:px-6 sm:py-4 md:gap-8 lg:flex-row">
          {/* Order Details */}
          <div className="flex-1">
            <Card>
                <CardHeader>
                    <div className='flex justify-between items-center'>
                        <CardTitle className="flex items-center gap-2">
                            Order Details
                            <Badge variant="secondary">{cart.length} items</Badge>
                        </CardTitle>
                        <Button variant="link" className='text-destructive' onClick={clearCart}>
                            <X className='w-4 h-4 mr-1'/> Clear All
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className='w-[60%]'>Product</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Subtotal</TableHead>
                                    <TableHead className='text-right'>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell>
                                        <Input placeholder="Add a Custom Product Name" className="border-none focus-visible:ring-0"/>
                                    </TableCell>
                                    <TableCell>
                                        <Input type="number" placeholder="Enter Price" className="border-none focus-visible:ring-0" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" className="w-6 h-6"><Minus className="w-3 h-3" /></Button>
                                            <span>1</span>
                                            <Button variant="ghost" size="icon" className="w-6 h-6"><Plus className="w-3 h-3" /></Button>
                                        </div>
                                    </TableCell>
                                    <TableCell></TableCell>
                                    <TableCell></TableCell>
                                </TableRow>
                                {cart.map(item => (
                                    <TableRow key={item.product.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Image src={item.product.image} alt={item.product.name} width={40} height={40} className='rounded-md' />
                                                <div>
                                                    <p className='font-medium'>{item.product.name}</p>
                                                    <p className='text-xs text-muted-foreground'>SKU: {item.product.sku} | Stock: {item.product.stock}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>KES {item.product.price.toFixed(2)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                                                    <Minus className="h-3 w-3" />
                                                </Button>
                                                <span className="text-sm w-4 text-center">{item.quantity}</span>
                                                <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                                                    <Plus className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                        <TableCell className='font-semibold'>KES {(item.product.price * item.quantity).toFixed(2)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => updateQuantity(item.product.id, 0)}>
                                                <Trash2 className="w-4 h-4 text-destructive" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
          </div>

          {/* Invoice */}
          <div className="sticky top-32 h-fit lg:max-w-md w-full space-y-4">
              <Card>
                <CardHeader className="flex flex-row justify-between items-center">
                    <CardTitle>Invoice</CardTitle>
                    <span className="text-muted-foreground font-mono text-sm">#12456</span>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-2">
                        <Input placeholder="Customer ID" className="flex-grow bg-muted" />
                        <Button variant="secondary" className="whitespace-nowrap"><Plus className="w-4 h-4 mr-2"/>New User</Button>
                    </div>
                    <Separator />
                     <div className="space-y-2 text-sm">
                        <h4 className="font-semibold">Payment summary</h4>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span>KES {cartSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Tax (5%)</span>
                            <span>KES {tax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex gap-2">
                            <Input placeholder="Promo Code" className="flex-grow bg-muted" />
                            <Button variant="secondary">Apply</Button>
                        </div>
                    </div>
                    <Separator />
                     <div className="space-y-2 text-sm">
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Total</span>
                            <span>KES {total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Discount</span>
                            <span className="text-destructive">-KES {discount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                         <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Roundoff</span>
                             <Switch />
                        </div>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                        <span>Total Payable</span>
                        <span>KES {totalPayable.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                </CardContent>
              </Card>

              <Card>
                  <CardHeader>
                      <CardTitle>Select Payment Method</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-3 gap-4">
                    <Button variant={paymentMethod === 'CASH' ? 'default' : 'outline'} className='h-20 flex-col gap-2' onClick={() => setPaymentMethod('CASH')}> <HandCoins className="h-6 w-6"/>CASH</Button>
                    <Button variant={paymentMethod === 'CARD' ? 'default' : 'outline'} className='h-20 flex-col gap-2' onClick={() => setPaymentMethod('CARD')}> <CreditCard className="h-6 w-6"/>CARD</Button>
                    <Button variant={paymentMethod === 'SCAN' ? 'default' : 'outline'} className='h-20 flex-col gap-2' onClick={() => setPaymentMethod('SCAN')}> <ScanLine className="h-6 w-6"/>SCAN</Button>
                  </CardContent>
                  <CardFooter className="flex-col gap-2">
                    <Button className="w-full" size="lg" onClick={handleCheckout} disabled={cart.length === 0}>Make Payment</Button>
                    <div className="grid grid-cols-2 gap-2 w-full">
                        <Button variant="outline" size="lg" className="bg-amber-400 text-amber-900 hover:bg-amber-500 border-amber-500">Hold</Button>
                        <Button variant="destructive" size="lg">Cancel</Button>
                    </div>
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
            <Button variant="outline">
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
    