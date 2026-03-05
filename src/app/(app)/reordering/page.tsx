
import { ReorderAnalysis } from '@/components/app/reorder-analysis';
import { products } from '@/lib/data';

export default function ReorderingPage() {
  const productOptions = products.map(p => ({ value: p.id, label: p.name }));

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">AI Smart Reordering</h2>
            <p className="text-muted-foreground max-w-2xl">
                Select a product to get AI-powered reordering suggestions. The model analyzes historical sales data and current inventory levels to recommend optimal reorder points and quantities.
            </p>
        </div>
        <ReorderAnalysis products={productOptions} />
    </div>
  );
}
