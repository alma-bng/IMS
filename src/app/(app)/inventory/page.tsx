'use client';

import { ProductTable } from "@/components/app/product-table";
import { Button } from "@/components/ui/button";
import { LayoutGrid, HardDrive, Sofa, Shirt, AlertTriangle, XCircle } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Product } from "@/lib/types";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";

export default function InventoryPage() {
  const firestore = useFirestore();
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'low_stock' | 'out_of_stock' | null>(null);

  const productsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);

  const { data: products, isLoading } = useCollection<Product>(productsRef);

  const filteredProducts = products?.filter(p => {
    const categoryMatch = categoryFilter ? p.category === categoryFilter : true;
    const statusMatch = statusFilter ? 
      (statusFilter === 'low_stock' ? (p.stock > 0 && p.stock < 10) : p.stock === 0) : 
      true;
    return categoryMatch && statusMatch;
  }) || [];

  const handleClearFilters = () => {
    setCategoryFilter(null);
    setStatusFilter(null);
  }

  return (
    <div className="grid flex-1 items-start gap-8 p-4 sm:px-6 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
      <aside className="sticky top-20 hidden h-fit md:block">
        <h3 className="mb-4 text-lg font-semibold">Filters</h3>
        <div className="space-y-6">
          <div>
            <h4 className="mb-2 text-sm font-semibold text-muted-foreground">CATEGORY</h4>
            <nav className="flex flex-col space-y-1">
              <Button variant={!categoryFilter && !statusFilter ? "secondary" : "ghost"} className="justify-start gap-2" onClick={handleClearFilters}>
                <LayoutGrid className="h-4 w-4" /> All Products
              </Button>
              <Button variant={categoryFilter === 'Electronics' ? "secondary" : "ghost"} className="justify-start gap-2" onClick={() => setCategoryFilter(cat => cat === 'Electronics' ? null : 'Electronics')}>
                <HardDrive className="h-4 w-4" /> Electronics
              </Button>
              <Button variant={categoryFilter === 'Furniture' ? "secondary" : "ghost"} className="justify-start gap-2" onClick={() => setCategoryFilter(cat => cat === 'Furniture' ? null : 'Furniture')}>
                <Sofa className="h-4 w-4" /> Furniture
              </Button>
              <Button variant={categoryFilter === 'Apparel' ? "secondary" : "ghost"} className="justify-start gap-2" onClick={() => setCategoryFilter(cat => cat === 'Apparel' ? null : 'Apparel')}>
                <Shirt className="h-4 w-4" /> Apparel
              </Button>
            </nav>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold text-muted-foreground">INVENTORY STATUS</h4>
            <nav className="flex flex-col space-y-1">
              <Button variant={statusFilter === 'low_stock' ? "secondary" : "ghost"} className="justify-start gap-2 text-amber-500 hover:text-amber-600" onClick={() => setStatusFilter(stat => stat === 'low_stock' ? null : 'low_stock')}>
                <AlertTriangle className="h-4 w-4" /> Low Stock
              </Button>
              <Button variant={statusFilter === 'out_of_stock' ? "secondary" : "ghost"} className="justify-start gap-2 text-destructive hover:text-destructive/80" onClick={() => setStatusFilter(stat => stat === 'out_of_stock' ? null : 'out_of_stock')}>
                <XCircle className="h-4 w-4" /> Out of Stock
              </Button>
            </nav>
          </div>
        </div>
      </aside>
      <main>
        {isLoading ? <ProductTableSkeleton /> : <ProductTable data={filteredProducts} />}
      </main>
    </div>
  );
}

function ProductTableSkeleton() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-60" />
                    <Skeleton className="h-4 w-80" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-28" />
                    <Skeleton className="h-10 w-40" />
                </div>
            </div>
            <Card>
                <CardHeader className="border-b p-4">
                     <Skeleton className="h-10 w-full" />
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                             <TableRow>
                                <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                                <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                                <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                                <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                                <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                                <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                                <TableHead className="w-[100px]"><Skeleton className="h-5 w-16" /></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[...Array(5)].map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
                 <CardFooter className="justify-between pt-4">
                    <Skeleton className="h-5 w-48" />
                    <div className="flex items-center space-x-1">
                        <Skeleton className="h-9 w-20" />
                        <Skeleton className="h-9 w-20" />
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}
