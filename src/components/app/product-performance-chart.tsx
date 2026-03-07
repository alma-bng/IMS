
"use client"

import type { Sale } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { Skeleton } from "@/components/ui/skeleton";

interface ProductPerformanceChartProps {
  salesData: Sale[];
  isLoading: boolean;
}

const COLORS = [
  "hsl(var(--chart-1))", 
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))"
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col space-y-1">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              Product
            </span>
            <span className="font-bold text-muted-foreground">
              {label}
            </span>
          </div>
          <div className="flex flex-col space-y-1">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              Revenue
            </span>
            <span className="font-bold">
              KES {payload[0].value.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return null;
};


export function ProductPerformanceChart({ salesData, isLoading }: ProductPerformanceChartProps) {
    const processData = (sales: Sale[]) => {
        const performance: { [key: string]: { name: string, value: number } } = {};
        sales.forEach(sale => {
            sale.items.forEach(item => {
                if (!performance[item.productId]) {
                    performance[item.productId] = { name: item.productName, value: 0 };
                }
                performance[item.productId].value += item.price * item.quantity;
            });
        });
        
        return Object.values(performance)
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);
    };

    const chartData = processData(salesData);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Top Performing Products</CardTitle>
                <CardDescription>Top 5 products by revenue this month</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              {isLoading ? (
                <div className="w-full h-[350px] flex items-center justify-center">
                  <Skeleton className="w-full h-full" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart 
                      data={chartData} 
                      margin={{
                          bottom: 60,
                          left: 20
                      }}
                    >
                        <XAxis 
                          dataKey="name" 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          angle={-45}
                          textAnchor="end"
                          interval={0}
                        />
                        <YAxis 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `KES ${Number(value)/1000}k`}
                        />
                        <Tooltip
                            cursor={{fill: 'hsl(var(--muted))'}}
                            content={<CustomTooltip />}
                        />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
        </Card>
    );
}
