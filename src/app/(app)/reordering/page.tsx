
'use client';
import React from 'react';
import { ReorderAnalysis } from '@/components/app/reorder-analysis';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Product } from '@/lib/types';


export default function ReorderingPage() {
  const firestore = useFirestore();
  const productsRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
  const { data: products, isLoading } = useCollection<Product>(productsRef);

  const productOptions = React.useMemo(() => 
    (products || []).map(p => ({ value: p.id, label: p.name })), 
    [products]
  );

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Smart Reordering</h2>
            <p className="text-muted-foreground max-w-2xl">
                Select a product to get AI-powered reordering suggestions. The model analyzes historical sales data and current inventory levels to recommend optimal reorder points and quantities.
            </p>
        </div>
        <ReorderAnalysis products={productOptions} isLoading={isLoading} />
    </div>
  );
}
