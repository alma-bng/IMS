
"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { Sale } from "@/lib/types"
import { subDays, format } from 'date-fns'

interface SalesChartProps {
  salesData: Sale[]
}

export function SalesChart({ salesData }: SalesChartProps) {
  const processData = (sales: Sale[]) => {
    const today = new Date();
    const salesByDay: { [key: string]: number } = {};

    for (let i = 0; i < 30; i++) {
        const date = subDays(today, i);
        const formattedDate = format(date, 'MMM d');
        salesByDay[formattedDate] = 0;
    }
    
    sales.forEach(sale => {
      const saleDate = new Date(sale.date);
      if (saleDate >= subDays(today, 30)) {
        const day = format(saleDate, 'MMM d');
        if (salesByDay[day] !== undefined) {
          salesByDay[day] += sale.totalPrice;
        }
      }
    });

    return Object.entries(salesByDay).map(([name, total]) => ({ name, total })).reverse();
  };

  const chartData = processData(salesData);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales Overview</CardTitle>
        <CardDescription>Total revenue from sales over the last 30 days.</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
            <XAxis
              dataKey="name"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `KES ${value}`}
            />
             <Tooltip
              contentStyle={{
                background: "hsl(var(--background))",
                borderColor: "hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
              labelStyle={{ color: "hsl(var(--foreground))" }}
              itemStyle={{ color: "hsl(var(--primary))" }}
              cursor={{ fill: "hsl(var(--card))" }}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
