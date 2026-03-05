"use client"

import type { Sale } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface ProductPerformanceChartProps {
  salesData: Sale[];
}

const COLORS = [
  "hsl(var(--chart-1))", 
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))"
];

export function ProductPerformanceChart({ salesData }: ProductPerformanceChartProps) {
    const processData = (sales: Sale[]) => {
        const performance: { [key: string]: { name: string, value: number } } = {};
        sales.forEach(sale => {
            if (!performance[sale.productId]) {
                performance[sale.productId] = { name: sale.productName, value: 0 };
            }
            performance[sale.productId].value += sale.totalPrice;
        });
        
        return Object.values(performance)
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);
    };

    const chartData = processData(salesData);

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle>Top Performing Products</CardTitle>
                <CardDescription>Top 5 products by revenue this month</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center flex-1">
                <div className="space-y-4 w-full">
                    {chartData.map((product, index) => (
                        <div key={product.name} className="flex items-center">
                            <span className="w-2.5 h-2.5 rounded-full mr-3 shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                            <span className="text-sm text-muted-foreground">{product.name}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
