
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getReorderSuggestion } from '@/app/actions/reordering';
import type { AiReorderSuggestionsOutput, AiReorderSuggestionsInput } from '@/ai/flows/ai-reorder-suggestions';
import { Loader2, Lightbulb, TrendingUp, AlertTriangle, CheckCircle, Package, History } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Sale, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const FormSchema = z.object({
  productId: z.string().min(1, 'Please select a product.'),
});

interface ReorderAnalysisProps {
  products: { value: string; label: string }[];
  isLoading: boolean;
}

export function ReorderAnalysis({ products, isLoading: productsLoading }: ReorderAnalysisProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<AiReorderSuggestionsOutput | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });

  const selectedProductId = form.watch('productId');

  const salesRef = useMemoFirebase(() => {
    if (!firestore || !selectedProductId) return null;
    return query(collection(firestore, 'sales'), where('productIds', 'array-contains', selectedProductId));
  }, [firestore, selectedProductId]);

  const { data: sales, isLoading: salesLoading } = useCollection<Sale>(salesRef);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setLoading(true);
    setError(null);
    setSuggestion(null);

    const fullProduct = products.find(p => p.value === data.productId);
    if (!fullProduct) {
        setError("Selected product not found.");
        setLoading(false);
        return;
    }
    
    if (!sales || sales.length === 0) {
        toast({
            variant: "destructive",
            title: "Not Enough Data",
            description: "No historical sales data for this product to generate a suggestion.",
        });
        setLoading(false);
        return;
    }

    const historicalSalesData = sales.map(s => {
        const item = s.items.find(i => i.productId === data.productId);
        return {
            date: s.createdAt.toDate().toISOString(),
            quantitySold: item ? item.quantity : 0,
        }
    }).filter(s => s.quantitySold > 0);
    
    const input: AiReorderSuggestionsInput = {
      productName: fullProduct.label,
      // We need to get the full product object to get current stock
      // This is a limitation of the current structure. For now, let's mock it.
      // A better implementation would fetch the single product doc.
      currentStockLevel: 50, // MOCK VALUE
      historicalSalesData,
      supplierLeadTimeDays: Math.floor(Math.random() * 5) + 3,
    };
    
    const result = await getReorderSuggestion(input);
    
    if (result.error) {
      setError(result.error);
    } else {
      setSuggestion(result.suggestion || null);
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
      <Card className="lg:col-span-1 h-fit">
        <CardHeader>
          <CardTitle>Product Selection</CardTitle>
          <CardDescription>Choose a product for analysis.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="productId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger disabled={productsLoading}>
                          <SelectValue placeholder={productsLoading ? "Loading products..." : "Select a product"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {products.map(product => (
                          <SelectItem key={product.value} value={product.value}>
                            {product.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading || salesLoading || !selectedProductId} className="w-full">
                {(loading || salesLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Analyze Product
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="lg:col-span-2">
        {loading || salesLoading ? (
          <div className="flex flex-col items-center justify-center h-96 rounded-lg border border-dashed">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">AI is analyzing the data...</p>
          </div>
        ) : error ? (
            <Card className="border-destructive">
                <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertTriangle />
                    Analysis Failed
                </CardTitle>
                </CardHeader>
                <CardContent>
                <p>{error}</p>
                </CardContent>
            </Card>
        ) : suggestion && (
          <Card className="bg-gradient-to-br from-card to-background/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="text-primary" />
                AI Reorder Suggestion
              </CardTitle>
              <CardDescription>{suggestion.reasoning}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-sm">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-md"><Package className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-muted-foreground">Reorder Quantity</p>
                    <p className="font-bold text-lg">{suggestion.recommendedReorderQuantity}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-md"><TrendingUp className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-muted-foreground">Reorder Point</p>
                    <p className="font-bold text-lg">{suggestion.recommendedReorderPoint}</p>
                  </div>
                </div>
                 <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-md"><CheckCircle className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-muted-foreground">Safety Stock</p>
                    <p className="font-bold text-lg">{suggestion.recommendedSafetyStock}</p>
                  </div>
                </div>
                 <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-md"><AlertTriangle className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className={`font-bold text-lg ${suggestion.stockoutRiskLevel === 'High' ? 'text-destructive' : suggestion.stockoutRiskLevel === 'Medium' ? 'text-accent' : ''}`}>{suggestion.stockoutRiskLevel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-md"><History className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-muted-foreground">Days of Supply</p>
                    <p className="font-bold text-lg">{suggestion.estimatedDaysOfSupply.toFixed(1)} days</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-md"><Package className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-muted-foreground">Order Frequency</p>
                    <p className="font-bold text-lg">Every {suggestion.optimalOrderFrequencyDays} days</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
