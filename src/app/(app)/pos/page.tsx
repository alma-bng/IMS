
"use client";

import { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { CartItem, Product, StoreSettings, SaleItem } from "@/lib/types";
import Image from "next/image";
import { Separator } from '@/components/ui/separator';
import { Plus, Minus, Trash2, Search, ScanLine, CreditCard, HandCoins, Printer, CheckCircle, X, ShoppingCart, Smartphone } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuthContext } from '@/components/app/auth-provider';
import { useCollection, useFirestore, useMemoFirebase, useDoc } from "@/firebase";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { collection, doc, writeBatch, increment, serverTimestamp } from 'firebase/firestore';
import { Receipt } from '@/components/app/receipt';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { usePaystackPayment } from 'react-paystack';


type PaymentMethod = 'CASH' | 'CARD' | 'PAYSTACK';

type CompletedOrder = {
    id: string;
    items: SaleItem[];
    totalPrice: number;
    subtotal: number;
    vat: number;
    paymentMethod: PaymentMethod;
    createdAt: Date;
    amountTendered?: number;
    changeDue?: number;
};


export default function POSPage() {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [amountTendered, setAmountTendered] = useState('');
    const [activeTab, setActiveTab] = useState('products');
    const [paymentError, setPaymentError] = useState<string | null>(null);
    
    const { toast } = useToast();
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');

    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [lastCompletedOrder, setLastCompletedOrder] = useState<CompletedOrder | null>(null);
    
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [orderToPreview, setOrderToPreview] = useState<CompletedOrder | null>(null);

    const { user, profile } = useAuthContext();
    const firestore = useFirestore();

    const productsRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
    const { data: allProducts, isLoading: productsLoading } = useCollection<Product>(productsRef);

    const storeSettingsRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'store') : null, [firestore]);
    const { data: storeSettings } = useDoc<StoreSettings>(storeSettingsRef);

    const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [cart]);
    const vat = useMemo(() => cartSubtotal * 0.16, [cartSubtotal]);
    const discount = 0; // Simplified for now
    const totalPayable = useMemo(() => cartSubtotal + vat - discount, [cartSubtotal, vat]);
    
    const paystackConfig = {
        reference: new Date().getTime().toString(),
        email: profile?.email || 'customer@example.com',
        amount: totalPayable * 100, // Paystack amount is in the lowest currency unit (e.g., cents)
        publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
        currency: 'KES',
    };
    
    const initializePayment = usePaystackPayment(paystackConfig);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const filteredProducts = useMemo(() => {
        if (!allProducts) return [];
        if (!debouncedSearchTerm) return allProducts;
        const lowercasedTerm = debouncedSearchTerm.toLowerCase();
        return allProducts.filter(p =>
            p.name.toLowerCase().includes(lowercasedTerm) ||
            p.sku.toLowerCase().includes(lowercasedTerm) ||
            p.category.toLowerCase().includes(lowercasedTerm)
        );
    }, [allProducts, debouncedSearchTerm]);

    const addProductToCart = (product: Product) => {
        const existingItem = cart.find(item => item.product.id === product.id);

        if (product.stock <= 0) {
            toast({
                variant: "destructive",
                title: "Out of Stock",
                description: `${product.name} is currently out of stock.`,
            });
            return;
        }

        if (existingItem && existingItem.quantity >= product.stock) {
            toast({
                variant: "destructive",
                title: "Stock Limit Reached",
                description: `You cannot add more of ${product.name}. All ${product.stock} units are in the cart.`,
            });
            return;
        }
        
        setCart(currentCart => {
            if (existingItem) {
                return currentCart.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...currentCart, { product, quantity: 1 }];
        });
        setSearchTerm('');
        setActiveTab('cart');
    };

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

    const clearCart = () => {
        setCart([]);
        setAmountTendered('');
        setPaymentError(null);
    };

    const tenderedAmount = Number(amountTendered);
    const changeDue = tenderedAmount > 0 ? tenderedAmount - totalPayable : 0;

    const finalizeSale = async (method: PaymentMethod, transactionRef?: string) => {
        if (!firestore || !user || cart.length === 0) {
            toast({ variant: "destructive", title: "Cannot process sale", description: "Missing required information." });
            return;
        }
        
        const finalChangeDue = method === 'CASH' ? tenderedAmount - totalPayable : undefined;

        const batch = writeBatch(firestore);
        const saleDocRef = doc(collection(firestore, "sales"));

        const saleData = {
            id: saleDocRef.id,
            items: cart.map(item => ({
                productId: item.product.id,
                productName: item.product.name,
                quantity: item.quantity,
                price: item.product.price,
            })),
            productIds: cart.map(item => item.product.id),
            subtotal: cartSubtotal,
            vat: vat,
            totalPrice: totalPayable,
            paymentMethod: method,
            userId: user.uid,
            createdAt: serverTimestamp(),
            ...(transactionRef && { transactionRef }),
        };
        batch.set(saleDocRef, saleData);

        for (const item of cart) {
            const productRef = doc(firestore, "products", item.product.id);
            batch.update(productRef, { stock: increment(-item.quantity) });
        }

        try {
            await batch.commit();
            setLastCompletedOrder({
                id: saleDocRef.id,
                items: saleData.items,
                totalPrice: totalPayable,
                subtotal: cartSubtotal,
                vat: vat,
                paymentMethod: method,
                createdAt: new Date(),
                amountTendered: tenderedAmount || undefined,
                changeDue: finalChangeDue,
            });
            setIsCheckoutOpen(true);
            setCart([]);
            setAmountTendered('');
            setPaymentError(null);
        } catch (error) {
            console.error("Error committing sale:", error);
            toast({
                variant: "destructive",
                title: "Sale Failed",
                description: "There was an error saving the transaction. Please try again."
            });
        }
    };

    const handleCheckout = () => {
        if (cart.length === 0) {
            toast({ variant: "destructive", title: "Empty Cart" });
            return;
        }
    
        setPaymentError(null);
    
        if (paymentMethod === 'CASH') {
            if (!tenderedAmount || tenderedAmount < totalPayable) {
                setPaymentError(`Amount must be at least KES ${totalPayable.toFixed(2)}.`);
                return;
            }
            finalizeSale('CASH');
        } else if (paymentMethod === 'CARD') {
            finalizeSale('CARD');
        } else if (paymentMethod === 'PAYSTACK') {
            if (!paystackConfig.publicKey) {
                toast({ variant: "destructive", title: "Configuration Error", description: "Paystack public key is not set." });
                return;
            }

            const onSuccess = (transaction: any) => {
                finalizeSale('PAYSTACK', transaction.reference);
            };
        
            const onClose = () => {
                toast({ variant: "default", title: "Payment Canceled", description: "The payment process was not completed." });
            };

            initializePayment(onSuccess, onClose);
        }
    };

    const handleNewSale = () => {
        setIsCheckoutOpen(false);
        setLastCompletedOrder(null);
        setActiveTab('products');
    };

    const handlePrintPreview = () => {
        if (cart.length === 0) {
            toast({ variant: 'destructive', title: 'Cart is empty' });
            return;
        }
        const order: CompletedOrder = {
            id: 'PREVIEW',
            items: cart.map(item => ({
                productId: item.product.id,
                productName: item.product.name,
                quantity: item.quantity,
                price: item.product.price,
            })),
            totalPrice: totalPayable,
            subtotal: cartSubtotal,
            vat,
            paymentMethod: paymentMethod,
            createdAt: new Date(),
            amountTendered: tenderedAmount ? Number(tenderedAmount) : undefined,
            changeDue: tenderedAmount && Number(tenderedAmount) > totalPayable ? changeDue : undefined,
        };
        setOrderToPreview(order);
        setIsPreviewOpen(true);
    };

    const handlePrintFinalReceipt = () => {
        if (lastCompletedOrder) {
            setIsCheckoutOpen(false);
            setOrderToPreview(lastCompletedOrder);
            setIsPreviewOpen(true);
        }
    };
    
    const handlePrint = () => {
        const printableArea = document.getElementById('receipt-to-print');
        if (printableArea) {
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write('<html><head><title>Print Receipt</title>');
                printWindow.document.write('<style>@media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .no-print { display: none !important; } .printable-receipt { font-family: monospace; color: black; background: white; width: 320px; margin: 0 auto; padding: 1rem; font-size: 0.75rem; } .printable-receipt h2 { font-size: 1rem; font-weight: bold; } .printable-receipt .text-center { text-align: center; } .printable-receipt .space-y-1 > * + * { margin-top: 0.25rem; } .printable-receipt .mb-3 { margin-bottom: 0.75rem; } .printable-receipt .border-t { border-top-width: 1px; } .printable-receipt .border-b { border-bottom-width: 1px; } .printable-receipt .border-dashed { border-style: dashed; } .printable-receipt .border-black { border-color: black; } .printable-receipt .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; } .printable-receipt .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; } .printable-receipt .space-y-0_5 > * + * { margin-top: 0.125rem; } .printable-receipt .flex { display: flex; } .printable-receipt .justify-between { justify-content: space-between; } .printable-receipt table { width: 100%; } .printable-receipt th { font-weight: bold; } .printable-receipt .text-left { text-align: left; } .printable-receipt .text-right { text-align: right; } .printable-receipt .py-0_5 { padding-top: 0.125rem; padding-bottom: 0.125rem; } .printable-receipt .align-top { vertical-align: top; } .printable-receipt .pr-2 { padding-right: 0.5rem; } .printable-receipt .mt-2 { margin-top: 0.5rem; } .printable-receipt .pt-2 { padding-top: 0.5rem; } .printable-receipt .my-1 { margin-top: 0.25rem; margin-bottom: 0.25rem; } .printable-receipt .font-bold { font-weight: bold; } .printable-receipt .text-sm { font-size: 0.875rem; } .printable-receipt .mt-4 { margin-top: 1rem; } }</style>');
                printWindow.document.write('</head><body>');
                printWindow.document.write(printableArea.innerHTML);
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                
                printWindow.onload = () => {
                    printWindow.focus();
                    printWindow.print();
                    printWindow.close();
                };
            }
        }
    };


    return (
        <>
            <div id="main-pos-content" className="flex h-full flex-col bg-muted/40">
                <header className="sticky top-16 lg:top-0 z-10 flex h-auto min-h-16 items-center gap-4 border-b bg-background px-4 sm:px-6 flex-wrap">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search or scan products..."
                            className="w-full rounded-lg bg-muted pl-8 md:w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" size="lg" className="h-10 gap-2">
                        <ScanLine className="h-4 w-4" />
                        <span>Scan Barcode</span>
                    </Button>
                </header>

                <main className="flex flex-1 flex-col gap-4 p-4 sm:px-6 sm:py-4 md:gap-8 lg:flex-row">
                    <div className="flex-1 lg:grid lg:grid-cols-2 lg:gap-4 xl:grid-cols-3">
                         <Card className="lg:col-span-2 xl:col-span-3">
                            <Tabs value={activeTab} onValueChange={setActiveTab}>
                                <div className='p-4 border-b'>
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="products">Product Catalog</TabsTrigger>
                                        <TabsTrigger value="cart">
                                            <span className='mr-2'>Order Details</span>
                                            <Badge variant={activeTab === 'cart' ? 'default' : 'secondary'}>{cart.length}</Badge>
                                        </TabsTrigger>
                                    </TabsList>
                                </div>
                                <TabsContent value="products" className='m-0'>
                                     <ScrollArea className="h-[calc(70vh-60px)]">
                                        {productsLoading ? (
                                             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
                                                {[...Array(10)].map((_, i) => <Card key={i} className="animate-pulse bg-muted h-48" />)}
                                            </div>
                                        ) : filteredProducts.length === 0 && debouncedSearchTerm ? (
                                            <div className="h-[calc(70vh-120px)] flex flex-col items-center justify-center text-center text-muted-foreground p-4">
                                                <Search className="h-12 w-12 mb-4" />
                                                <h3 className="text-lg font-semibold">No products found for "{debouncedSearchTerm}"</h3>
                                                <p className="mt-2 text-sm">
                                                    Try checking your spelling or using a different term.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
                                                {filteredProducts.map(product => (
                                                    <Card key={product.id} onClick={() => addProductToCart(product)} className="cursor-pointer hover:border-primary transition-colors group">
                                                        <CardContent className="p-2 flex flex-col items-center text-center">
                                                            <div className="relative w-full h-24 mb-2">
                                                               <Image src={product.image} alt={product.name} layout="fill" className="object-contain" />
                                                            </div>
                                                            <p className="text-xs font-medium leading-tight group-hover:text-primary">{product.name}</p>
                                                            <p className="text-xs text-muted-foreground">KES {product.price.toFixed(2)}</p>
                                                            <Badge variant={product.stock > 0 ? 'secondary' : 'destructive'} className='mt-2'>{product.stock > 0 ? `In Stock: ${product.stock}` : 'Out of Stock'}</Badge>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </div>
                                        )}
                                    </ScrollArea>
                                </TabsContent>
                                <TabsContent value="cart" className='m-0'>
                                    {cart.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead className='w-[60%]'>PRODUCT</TableHead>
                                                        <TableHead>PRICE</TableHead>
                                                        <TableHead>QUANTITY</TableHead>
                                                        <TableHead>SUBTOTAL</TableHead>
                                                        <TableHead className='text-right'>
                                                            <Button variant="link" size="sm" className='text-destructive' onClick={clearCart}>
                                                                <X className='w-3 h-3 mr-1' /> Clear
                                                            </Button>
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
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
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center p-8 text-muted-foreground h-[calc(70vh-60px)]">
                                            <ShoppingCart className="mx-auto h-12 w-12" />
                                            <h3 className="mt-4 text-lg font-semibold">Your cart is empty</h3>
                                            <p className="mt-2 text-sm">
                                                Click on the 'Product Catalog' tab to start adding items.
                                            </p>
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        </Card>
                    </div>

                    <div className="sticky top-32 h-fit lg:max-w-md w-full space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Invoice Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Separator />
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span>KES {cartSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">VAT (16%)</span>
                                        <span>KES {vat.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total Payable</span>
                                    <span className='text-primary'>KES {totalPayable.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Payment Method</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-3 gap-4">
                                <Button variant={paymentMethod === 'CASH' ? 'default' : 'outline'} className='h-20 flex-col gap-2' onClick={() => setPaymentMethod('CASH')}> <HandCoins className="h-6 w-6" />CASH</Button>
                                <Button variant={paymentMethod === 'CARD' ? 'default' : 'outline'} className='h-20 flex-col gap-2' onClick={() => setPaymentMethod('CARD')}> <CreditCard className="h-6 w-6" />CARD</Button>
                                <Button variant={paymentMethod === 'PAYSTACK' ? 'default' : 'outline'} className='h-20 flex-col gap-2' onClick={() => setPaymentMethod('PAYSTACK')}> <Smartphone className="h-6 w-6" />PAYSTACK</Button>
                            </CardContent>
                        </Card>

                        {paymentMethod === 'CASH' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Cash Payment</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Label htmlFor="amount-tendered">Amount Tendered (KES)</Label>
                                    <Input 
                                        id="amount-tendered" 
                                        type="number" 
                                        placeholder="e.g., 5000" 
                                        value={amountTendered}
                                        onChange={(e) => {
                                            setAmountTendered(e.target.value);
                                            if (paymentError) setPaymentError(null);
                                        }}
                                        className={cn("text-lg", paymentError && "border-destructive focus-visible:ring-destructive")}
                                    />
                                    {paymentError && (
                                        <p className="text-sm font-medium text-destructive mt-2">{paymentError}</p>
                                    )}
                                     {tenderedAmount > 0 && !paymentError && (
                                        <div className={cn(
                                            "mt-4 text-center rounded-lg p-3",
                                            tenderedAmount >= totalPayable ? "bg-blue-100 dark:bg-blue-900/50" : "bg-red-100 dark:bg-red-900/50"
                                        )}>
                                            <p className={cn(
                                                "text-sm font-medium",
                                                tenderedAmount >= totalPayable ? "text-blue-600 dark:text-blue-300" : "text-red-600 dark:text-red-300"
                                            )}>
                                                {tenderedAmount >= totalPayable ? "Change Due" : "Amount Remaining"}
                                            </p>
                                            <p className={cn(
                                                "text-2xl font-bold",
                                                 tenderedAmount >= totalPayable ? "text-blue-800 dark:text-blue-200" : "text-red-800 dark:text-red-200"
                                            )}>
                                                KES {Math.abs(changeDue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                         <div className="space-y-2">
                            <Button variant="ghost" className="w-full justify-center text-muted-foreground" size="lg" onClick={handlePrintPreview} disabled={cart.length === 0}>
                                <Printer className="mr-2 h-4 w-4" /> Preview & Print
                            </Button>
                            <Button className="w-full" size="lg" onClick={handleCheckout} disabled={cart.length === 0}>
                                Make Payment
                            </Button>
                        </div>
                    </div>
                </main>
            </div>

            <Dialog open={isCheckoutOpen} onOpenChange={(open) => { if (!open) handleNewSale() }}>
                <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <div className="flex flex-col items-center text-center">
                            <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
                            <DialogTitle className="text-2xl">Transaction Successful</DialogTitle>
                            <DialogDescription>
                                Your sale has been processed.
                            </DialogDescription>
                        </div>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="bg-muted rounded-lg p-4 text-center">
                            <p className="text-sm text-muted-foreground">TOTAL CHARGED</p>
                            <p className="text-4xl font-bold text-primary">KES {lastCompletedOrder?.totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                            <p className="text-sm text-muted-foreground mt-1">Paid via {lastCompletedOrder?.paymentMethod}</p>
                        </div>
                        {lastCompletedOrder?.paymentMethod === 'CASH' && lastCompletedOrder.changeDue !== undefined && lastCompletedOrder.changeDue >= 0 && (
                            <div className="bg-blue-100 dark:bg-blue-900/50 rounded-lg p-4 text-center">
                                <p className="text-sm text-blue-600 dark:text-blue-300">CHANGE DUE</p>
                                <p className="text-3xl font-bold text-blue-800 dark:text-blue-200">
                                    KES {lastCompletedOrder.changeDue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                            </div>
                        )}
                    </div>
                    <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
                        <Button variant="outline" onClick={handlePrintFinalReceipt}>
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

            <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                <DialogContent className="max-w-xs p-0">
                    <DialogHeader className="p-4 pb-0 no-print">
                        <DialogTitle>Receipt Preview</DialogTitle>
                    </DialogHeader>
                    <div id="receipt-to-print">
                        {orderToPreview && (
                             <Receipt
                                order={orderToPreview}
                                cashierName={profile ? `${profile.firstName} ${profile.lastName}` : 'N/A'}
                                storeName={storeSettings?.storeName}
                                storeAddress={storeSettings?.storeAddress}
                            />
                        )}
                    </div>
                    {orderToPreview && (
                        <DialogFooter className="p-4 pt-0 border-t no-print">
                            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>Close</Button>
                            <Button onClick={handlePrint}>
                                <Printer className="mr-2 h-4 w-4" />
                                Print Receipt
                            </Button>
                        </DialogFooter>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
