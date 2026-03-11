'use client';

import React from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Product, PurchaseOrder } from '@/lib/types';
import { KpiCard } from "@/components/app/kpi-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, FileText, ArrowRightLeft, ShoppingCart, Plus } from "lucide-react";
import { Skeleton } from '@/components/ui/skeleton';

// This data will remain static for now as its backend is not yet implemented.
const adjustmentsLog = [
    { date: "Oct 24, 09:15 AM", item: "Salt 500g", quantity: -12, reason: "DAMAGED_GOODS", adjustedBy: "Kevin Mutua", reference: "REF-ADJ-992" },
    { date: "Oct 24, 08:30 AM", item: "Basmati Rice 5kg", quantity: 50, reason: "MANUAL_RESTOCK", adjustedBy: "Sarah Odhiambo", reference: "REF-ADJ-991" },
    { date: "Oct 23, 04:45 PM", item: "Milk 500ml (UHT)", quantity: -4, reason: "EXPIRED_REMOVAL", adjustedBy: "Kevin Mutua", reference: "REF-ADJ-990" },
    { date: "Oct 23, 11:20 AM", item: "Mineral Water 500ml", quantity: 24, reason: "STOCK_COUNT_CORRECTION", adjustedBy: "Admin Root", reference: "REF-ADJ-989" },
];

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
        default:
            return <Badge variant="outline">{reason}</Badge>;
    }
}


export default function StockAlertsPage() {
    const firestore = useFirestore();

    const productsRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
    const { data: products, isLoading: productsLoading } = useCollection<Product>(productsRef);

    const poRef = useMemoFirebase(() => firestore ? query(collection(firestore, 'purchaseOrders'), where('status', '==', 'Pending')) : null, [firestore]);
    const { data: draftOrders, isLoading: poLoading } = useCollection<PurchaseOrder>(poRef);

    const lowStockItems = React.useMemo(() => {
        if (!products) return [];
        // Low stock is defined as stock greater than 0 but less than 10
        return products.filter(p => p.stock > 0 && p.stock < 10);
    }, [products]);

    const criticalStockCount = lowStockItems.length;
    const draftOrdersCount = draftOrders?.length ?? 0;

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Stock Alerts & Adjustments</h2>
                    <p className="text-muted-foreground">Monitor inventory levels and record manual stock changes for the Kenyan market.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button>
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
                    value="28 Logged"
                    description={<span>Past 24 hours</span>}
                    icon={<ArrowRightLeft className="h-4 w-4 text-muted-foreground" />}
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
                            {adjustmentsLog.map((log) => (
                                <TableRow key={log.reference}>
                                    <TableCell>{log.date}</TableCell>
                                    <TableCell className="font-medium">{log.item}</TableCell>
                                    <TableCell className={`text-right font-bold ${log.quantity > 0 ? 'text-chart-2' : 'text-destructive'}`}>
                                        {log.quantity > 0 ? `+${log.quantity}` : log.quantity}
                                    </TableCell>
                                    <TableCell>{getReasonBadge(log.reason)}</TableCell>
                                    <TableCell>{log.adjustedBy}</TableCell>
                                    <TableCell>{log.reference}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    )
}
