
'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import type { Sale } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

interface RecentSalesProps {
  salesData: Sale[];
  isLoading: boolean;
}

export function RecentSales({ salesData, isLoading }: RecentSalesProps) {
  // Take the 5 most recent sales from the already sorted data
  const recentSales = salesData.slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Sales</CardTitle>
        <CardDescription>
          {isLoading ? <Skeleton className="h-4 w-32" /> : `You made ${salesData.length} sales.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-6">
            {[...Array(5)].map((_, i) => (
              <div className="flex items-center" key={i}>
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="ml-4 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-40" />
                </div>
                <Skeleton className="ml-auto h-5 w-16" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {recentSales.map(sale => (
              <div className="flex items-center" key={sale.id}>
                <Avatar className="h-9 w-9">
                  <AvatarImage src={`https://picsum.photos/seed/${sale.userId}/40/40`} alt="Avatar" data-ai-hint="person face"/>
                  <AvatarFallback>??</AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {sale.items[0].productName}{sale.items.length > 1 ? ` & ${sale.items.length - 1} more` : ''}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {`Sold by User ${sale.userId.substring(0,5)}`}
                  </p>
                </div>
                <div className="ml-auto font-medium">+KES {sale.totalPrice.toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
