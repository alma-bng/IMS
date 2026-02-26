"use client"

import * as React from "react"
import { Pie, PieChart, ResponsiveContainer, Cell, Legend } from "recharts"
import type { Sale } from "@/lib/types"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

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
    const chartConfig = Object.fromEntries(chartData.map((item, index) => [item.name, {label: item.name, color: COLORS[index % COLORS.length]}]));

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>Top Performing Products</CardTitle>
        <CardDescription>Top 5 products by revenue this month</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                strokeWidth={5}
              >
                 {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Legend content={({ payload }) => {
                return (
                  <ul className="flex flex-col space-y-1 text-sm text-muted-foreground mt-4">
                    {payload?.map((entry, index) => (
                      <li key={`item-${index}`} className="flex items-center">
                        <span className="mr-2 w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span>{entry.value}</span>
                      </li>
                    ))}
                  </ul>
                )
              }}
              verticalAlign="middle" align="right" layout="vertical" />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
