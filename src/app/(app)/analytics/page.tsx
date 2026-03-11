'use client';

import React, { useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Sale, Product } from '@/lib/types';
import { KpiCard } from "@/components/app/kpi-card";
import { DateRangePicker } from "@/components/app/date-range-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, ShoppingCart, Wallet, Package, FileDown, Loader2 } from "lucide-react";
import Image from "next/image";
import { Skeleton } from '@/components/ui/skeleton';

// Helper function to get a color from the theme for charts
const getChartColor = (index: number) => {
    const colors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-muted"];
    return colors[index % colors.length];
};

export default function AnalyticsPage() {
  const firestore = useFirestore();

  const salesRef = useMemoFirebase(() => firestore ? collection(firestore, 'sales') : null, [firestore]);
  const { data: sales, isLoading: salesLoading } = useCollection<Sale>(salesRef);

  const productsRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
  const { data: products, isLoading: productsLoading } = useCollection<Product>(productsRef);

  const isLoading = salesLoading || productsLoading;

  const analyticsData = useMemo(() => {
    if (isLoading || !sales || !products) {
      return {
        totalSales: 0,
        totalOrders: 0,
        avgOrderValue: 0,
        stockValue: 0,
        paymentMethods: [],
        stockByCategory: [],
        topProducts: [],
      };
    }

    // KPI Calculations
    const totalSales = sales.reduce((sum, sale) => sum + sale.totalPrice, 0);
    const totalOrders = sales.length;
    const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    const stockValue = products.reduce((sum, product) => sum + (product.price * product.stock), 0);

    // Payment Methods Calculation
    const paymentMethodMap = new Map<string, number>();
    sales.forEach(sale => {
      const currentTotal = paymentMethodMap.get(sale.paymentMethod) || 0;
      paymentMethodMap.set(sale.paymentMethod, currentTotal + sale.totalPrice);
    });
    const paymentMethods = Array.from(paymentMethodMap.entries())
      .map(([name, value], index) => ({
        name,
        value,
        percentage: totalSales > 0 ? (value / totalSales) * 100 : 0,
        color: getChartColor(index),
      }))
      .sort((a, b) => b.value - a.value);

    // Stock by Category Calculation
    const stockByCategoryMap = new Map<string, number>();
    products.forEach(product => {
      const currentTotal = stockByCategoryMap.get(product.category) || 0;
      stockByCategoryMap.set(product.category, currentTotal + (product.price * product.stock));
    });
     const stockByCategory = Array.from(stockByCategoryMap.entries())
      .map(([name, value], index) => ({
        name: name.toUpperCase(),
        value,
        percentage: stockValue > 0 ? (value / stockValue) * 100 : 0,
        color: getChartColor(index),
      }))
      .sort((a, b) => b.value - a.value);

    // Top Selling Products Calculation
    const productSalesMap = new Map<string, { product: Product; salesCount: number; totalValue: number }>();
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          const existing = productSalesMap.get(product.id) || { product, salesCount: 0, totalValue: 0 };
          existing.salesCount += item.quantity;
          existing.totalValue += item.quantity * item.price;
          productSalesMap.set(product.id, existing);
        }
      });
    });
    const topProducts = Array.from(productSalesMap.values())
        .sort((a, b) => b.totalValue - a.totalValue)
        .slice(0, 4)
        .map(p => ({
            name: p.product.name,
            category: p.product.category,
            unitPrice: p.product.price,
            salesCount: p.salesCount,
            totalValue: p.totalValue,
            image: p.product.image
        }));

    return { totalSales, totalOrders, avgOrderValue, stockValue, paymentMethods, stockByCategory, topProducts };
  }, [sales, products, isLoading]);

  if (isLoading) {
    return (
        <div className="flex h-[80vh] w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Advanced Analytics & Sales Reports</h2>
          <p className="text-muted-foreground">Real-time performance metrics and business intelligence for your store in KES.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker />
          <Button>
            <FileDown className="mr-2 h-4 w-4" />
            Export to PDF/Excel
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Sales (KES)"
          value={analyticsData.totalSales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          description={<span className="text-chart-2 font-medium">+12.5%</span>}
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Total Orders"
          value={analyticsData.totalOrders.toLocaleString()}
          description={<span className="text-destructive font-medium">-2.1%</span>}
          icon={<ShoppingCart className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Average Order Value"
          value={analyticsData.avgOrderValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          description={<span className="text-chart-2 font-medium">+5.4%</span>}
          icon={<Wallet className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Stock Value"
          value={analyticsData.stockValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          description={<span className="text-chart-2 font-medium">+0.8%</span>}
          icon={<Package className="h-4 w-4 text-muted-foreground" />}
        />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card className="col-span-full lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Sales by Payment Method</CardTitle>
            <CardDescription>Revenue distribution for the current month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {analyticsData.paymentMethods.length > 0 ? (
                analyticsData.paymentMethods.map(method => (
                    <div key={method.name}>
                        <div className="flex justify-between mb-1 text-sm">
                            <span className="flex items-center gap-2 font-medium">
                                <span className={`inline-block w-2.5 h-2.5 rounded-full ${method.color}`}></span>
                                {method.name}
                            </span>
                            <span className="text-muted-foreground">KES {method.value.toLocaleString()} ({method.percentage.toFixed(1)}%)</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className={`${method.color} h-2 rounded-full`} style={{width: `${method.percentage}%`}}></div>
                        </div>
                    </div>
                ))
            ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No payment data available.</p>
            )}
          </CardContent>
        </Card>
        <Card className="col-span-full lg:col-span-3">
          <CardHeader>
            <CardTitle>Category-wise Stock Value</CardTitle>
            <CardDescription>Inventory asset distribution</CardDescription>
          </CardHeader>
          <CardContent>
            {analyticsData.stockByCategory.length > 0 ? (
                <>
                    <div className="w-full bg-muted rounded-full h-4 flex overflow-hidden mb-6">
                      {analyticsData.stockByCategory.map(cat => (
                        <div key={cat.name} className={cat.color} style={{ width: `${cat.percentage}%` }}></div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
                        {analyticsData.stockByCategory.map(cat => (
                            <div key={cat.name} className="flex items-center justify-between">
                                 <div className="flex items-center gap-2">
                                    <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`}></span>
                                    <span className="font-medium">{cat.name}</span>
                                </div>
                                <span className="text-muted-foreground">KES {cat.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No stock data available.</p>
            )}
          </CardContent>
        </Card>
      </div>
       <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Top Selling Products</CardTitle>
            <CardDescription>Most popular items by sales volume</CardDescription>
          </div>
          <Button variant="link">View All</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Sales Count</TableHead>
                <TableHead className="text-right">Total Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analyticsData.topProducts.length > 0 ? (
                  analyticsData.topProducts.map((product, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center p-1">
                              <Image src={product.image} alt={product.name} width={32} height={32} className="rounded-sm object-contain" />
                          </div>
                          <span>{product.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-right">KES {product.unitPrice.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{product.salesCount}</TableCell>
                      <TableCell className="text-right font-bold text-primary">KES {product.totalValue.toLocaleString()}</TableCell>
                    </TableRow>
                  ))
              ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">No sales data available to determine top products.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
