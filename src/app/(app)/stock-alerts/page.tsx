'use client';

import React, { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, doc, writeBatch, increment, serverTimestamp } from 'firebase/firestore';
import type { Product, PurchaseOrder, StockAdjustment } from '@/lib/types';
import { useAuthContext } from '@/components/app/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { KpiCard } from "@/components/app/kpi-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, FileText, ArrowRightLeft, ShoppingCart, Plus, Loader2 } from "lucide-react";
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const getReasonBadge = (reason: string) => {
    switch (reason) {
        case 'DAMAGED_GOODS':
            return <Badge variant="destructive" className="bg-red-100 text-red-600 border-red-200">DAMAGED_GOODS</Badge>;
        case 'MANUAL_RESTOCK':
            return <Badge variant="secondary" className="bg-green-100 text-green-600 border-green-200">MANUAL_RESTOCK</Badge>;
        case 'EXPIRED_REMOVAL':
            return <Badge variant="destructive" className="bg-orange-100 text-orange-600 border-orange-200">EXPIRED_REMOVAL</Badge>;
        case 'STOCK_COUNT_CORRECTION':
            return <Badge variant="outline">STOCK_COUNT_CORRECTION</Badge>;
        case 'INITIAL_STOCK':
             return <Badge variant="secondary" className="bg-blue-100 text-blue-600 border-blue-200">INITIAL_STOCK</Badge>;
        default:
            return <Badge variant="outline">{reason}</Badge>;
    }
}

const ADJUSTMENT_REASONS: StockAdjustment['reason'][] = ['DAMAGED_GOODS', 'MANUAL_RESTOCK', 'EXPIRED_REMOVAL', 'STOCK_COUNT_CORRECTION', 'INITIAL_STOCK'];


export default function StockAlertsPage() {
    const firestore = useFirestore();
    const { profile } = useAuthContext();
    const { toast } = useToast();

    // Dialog state
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const productsRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
    const { data: products, isLoading: productsLoading } = useCollection<Product>(productsRef);

    const poRef = useMemoFirebase(() => firestore ? query(collection(firestore, 'purchaseOrders'), where('status', '==', 'Pending')) : null, [firestore]);
    const { data: draftOrders, isLoading: poLoading } = useCollection<PurchaseOrder>(poRef);

    const adjustmentsRef = useMemoFirebase(() => firestore ? query(collection(firestore, 'stockAdjustments'), orderBy('createdAt', 'desc')) : null, [firestore]);
    const { data: adjustmentsLog, isLoading: adjustmentsLoading } = useCollection<StockAdjustment>(adjustmentsRef);

    const lowStockItems = React.useMemo(() => {
        if (!products) return [];
        // Low stock is defined as stock greater than 0 but less than 10
        return products.filter(p => p.stock > 0 && p.stock < 10);
    }, [products]);

    const criticalStockCount = lowStockItems.length;
    const draftOrdersCount = draftOrders?.length ?? 0;
    
    const dailyAdjustmentsCount = React.useMemo(() => {
        if (!adjustmentsLog) return 0;
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return adjustmentsLog.filter(log => log.createdAt && log.createdAt.toDate() > twentyFourHoursAgo).length;
    }, [adjustmentsLog]);

    const handleNewAdjustment = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!firestore || !profile) {
            toast({ variant: 'destructive', title: 'Error', description: 'Cannot perform action. Not authenticated.' });
            return;
        }
        setIsSubmitting(true);
    
        const formData = new FormData(event.currentTarget);
        const productId = formData.get('productId') as string;
        const quantityChange = Number(formData.get('quantityChange'));
        const reason = formData.get('reason') as StockAdjustment['reason'];
        const reference = formData.get('reference') as string;
    
        const product = products?.find(p => p.id === productId);
    
        if (!product || !quantityChange || !reason) {
            toast({ variant: 'destructive', title: 'Invalid Input', description: 'Please fill out all required fields.' });
            setIsSubmitting(false);
            return;
        }
        
        if ((product.stock + quantityChange) < 0) {
            toast({ variant: 'destructive', title: 'Invalid Quantity', description: `Cannot adjust stock for ${product.name} to below zero.` });
            setIsSubmitting(false);
            return;
        }
    
        const batch = writeBatch(firestore);
    
        const adjustmentDocRef = doc(collection(firestore, 'stockAdjustments'));
        const adjustmentData = {
            productId: product.id,
            productName: product.name,
            quantityChange: quantityChange,
            reason: reason,
            adjustedByUserId: profile.id,
            adjustedByUserName: `${profile.firstName} ${profile.lastName}`,
            reference: reference || '',
        };
        batch.set(adjustmentDocRef, {...adjustmentData, id: adjustmentDocRef.id, createdAt: serverTimestamp()});
    
        const productDocRef = doc(firestore, 'products', product.id);
        batch.update(productDocRef, {
            stock: increment(quantityChange),
            updatedAt: serverTimestamp(),
        });

        const auditLogsCollection = collection(firestore, "auditLogs");
        const newLogRef = doc(auditLogsCollection);
        const auditLogData = {
            id: newLogRef.id,
            actorId: profile.id,
            actorEmail: profile.email,
            action: 'STOCK_ADJUSTMENT',
            target: {
                type: 'Product',
                id: product.id,
                displayName: product.name,
            },
            details: `Stock for '${product.name}' changed by ${quantityChange}. Reason: ${reason}.`,
            createdAt: serverTimestamp(),
        };
        batch.set(newLogRef, auditLogData);
    
        try {
            await batch.commit();
            toast({ title: 'Success', description: 'Stock adjustment has been logged successfully.' });
            setIsDialogOpen(false);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to save stock adjustment. ' + error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Stock Alerts & Adjustments</h2>
                        <p className="text-muted-foreground">Monitor inventory levels and record manual stock changes for the Kenyan market.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button onClick={() => setIsDialogOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            New Adjustment
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <KpiCard
                        title="Critical Stock"
                        value={`${criticalStockCount} Items`}
                        description={<span className="text-destructive font-medium">Needs immediate attention</span>}
                        icon={<AlertCircle className="h-6 w-6 text-destructive" />}
                        isLoading={productsLoading}
                    />
                    <KpiCard
                        title="Draft Orders"
                        value={`${draftOrdersCount} POs`}
                        description={<span>Awaiting approval</span>}
                        icon={<FileText className="h-4 w-4 text-muted-foreground" />}
                        isLoading={poLoading}
                    />
                    <KpiCard
                        title="Daily Adjustments"
                        value={`${dailyAdjustmentsCount} Logged`}
                        description={<span>Past 24 hours</span>}
                        icon={<ArrowRightLeft className="h-4 w-4 text-muted-foreground" />}
                        isLoading={adjustmentsLoading}
                    />
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Low Stock Alerts</CardTitle>
                            <CardDescription>Items that have fallen below their set threshold of 10 units.</CardDescription>
                        </div>
                        <Badge variant="destructive">Action Required</Badge>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item Name</TableHead>
                                    <TableHead className="text-center">Current Stock</TableHead>
                                    <TableHead>Unit Price (KES)</TableHead>
                                    <TableHead>Preferred Supplier</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {productsLoading ? (
                                    [...Array(3)].map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                                            <TableCell className="text-center"><Skeleton className="h-5 w-16 mx-auto" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-8 w-32 ml-auto" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : lowStockItems.length > 0 ? (
                                    lowStockItems.map((item) => (
                                    <TableRow key={item.sku}>
                                        <TableCell>
                                            <div className="font-medium">{item.name}</div>
                                            <div className="text-sm text-muted-foreground">SKU: {item.sku}</div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="destructive" className="font-semibold">{item.stock} Units</Badge>
                                        </TableCell>
                                        <TableCell>KES {item.price.toFixed(2)}</TableCell>
                                        <TableCell>{item.supplier}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="outline" size="sm">
                                                <ShoppingCart className="mr-2 h-4 w-4" />
                                                Quick Reorder
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            No low stock items. Everything is well-stocked!
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Recent Stock Adjustments Log</CardTitle>
                            <CardDescription>A log of all manual changes made to inventory levels.</CardDescription>
                        </div>
                        <Button variant="link">View All History</Button>
                    </CardHeader>
                    <CardContent>
                    <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date & Time</TableHead>
                                    <TableHead>Item</TableHead>
                                    <TableHead className="text-right">Qty</TableHead>
                                    <TableHead>Reason Code</TableHead>
                                    <TableHead>Adjusted By</TableHead>
                                    <TableHead>Reference</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {adjustmentsLoading ? (
                                    [...Array(5)].map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-5 w-12" /></TableCell>
                                            <TableCell><Skeleton className="h-6 w-32 rounded-full" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : adjustmentsLog && adjustmentsLog.length > 0 ? (
                                    adjustmentsLog.map((log) => (
                                        <TableRow key={log.id}>
                                            <TableCell>{log.createdAt ? format(log.createdAt.toDate(), 'PPpp') : 'N/A'}</TableCell>
                                            <TableCell className="font-medium">{log.productName}</TableCell>
                                            <TableCell className={`text-right font-bold ${log.quantityChange > 0 ? 'text-chart-2' : 'text-destructive'}`}>
                                                {log.quantityChange > 0 ? `+${log.quantityChange}` : log.quantityChange}
                                            </TableCell>
                                            <TableCell>{getReasonBadge(log.reason)}</TableCell>
                                            <TableCell>{log.adjustedByUserName}</TableCell>
                                            <TableCell>{log.reference || 'N/A'}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">
                                            No stock adjustments have been logged yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <form onSubmit={handleNewAdjustment}>
                        <DialogHeader>
                            <DialogTitle>New Stock Adjustment</DialogTitle>
                            <DialogDescription>
                                Manually adjust the stock level for a product. This will be logged for auditing.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-6">
                            <div className="space-y-2">
                                <Label htmlFor="productId">Product</Label>
                                <Select name="productId" required>
                                    <SelectTrigger disabled={productsLoading}>
                                        <SelectValue placeholder={productsLoading ? 'Loading...' : 'Select a product'} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {products?.map(p => <SelectItem key={p.id} value={p.id}>{p.name} (Current: {p.stock})</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="quantityChange">Quantity Change</Label>
                                <Input id="quantityChange" name="quantityChange" type="number" placeholder="e.g., -5 or 10" required />
                                <p className="text-xs text-muted-foreground">Use a negative number to decrease stock.</p>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="reason">Reason</Label>
                                <Select name="reason" required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a reason" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ADJUSTMENT_REASONS.map(r => (
                                            <SelectItem key={r} value={r}>{r.replace(/_/g, ' ')}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="reference">Reference (Optional)</Label>
                                <Input id="reference" name="reference" placeholder="e.g., INV-COUNT-Q2" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSubmitting}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Log Adjustment
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    )
}
