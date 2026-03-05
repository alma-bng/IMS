
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { sales } from "@/lib/data"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { subMonths } from 'date-fns';

export function RecentSales() {
  const recentSales = sales.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
  const oneMonthAgo = subMonths(new Date(), 1);
  const salesThisMonth = sales.filter(s => new Date(s.date) > oneMonthAgo).length;


  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Sales</CardTitle>
        <CardDescription>You made {salesThisMonth} sales this month.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {recentSales.map(sale => (
            <div className="flex items-center" key={sale.id}>
              <Avatar className="h-9 w-9">
                <AvatarImage src={sale.customer.avatar} alt="Avatar" data-ai-hint="person face"/>
                <AvatarFallback>{sale.customer.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div className="ml-4 space-y-1">
                <p className="text-sm font-medium leading-none">{sale.customer.name}</p>
                <p className="text-sm text-muted-foreground">
                  {sale.customer.email}
                </p>
              </div>
              <div className="ml-auto font-medium">+KES {sale.totalPrice.toFixed(2)}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
