
import { KpiCard } from "@/components/app/kpi-card";
import { DateRangePicker } from "@/components/app/date-range-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, ShoppingCart, Wallet, Package, FileDown } from "lucide-react";
import Image from "next/image";

const topProductsData = [
  { name: 'iPhone 14 Pro Max', category: 'Electronics', unitPrice: 155000, salesCount: 42, totalValue: 6510000, image: 'https://picsum.photos/seed/tp1/40/40' },
  { name: 'MacBook Air M2', category: 'Electronics', unitPrice: 145000, salesCount: 28, totalValue: 4060000, image: 'https://picsum.photos/seed/tp2/40/40' },
  { name: 'Premium Kenyan Coffee (1kg)', category: 'Food & Beverage', unitPrice: 2400, salesCount: 156, totalValue: 374400, image: 'https://picsum.photos/seed/tp3/40/40' },
  { name: 'Sony WH-1000XM5', category: 'Electronics', unitPrice: 45000, salesCount: 18, totalValue: 810000, image: 'https://picsum.photos/seed/tp4/40/40' },
];

const paymentMethods = [
    { name: "M-Pesa", value: 650000, percentage: 52, color: "bg-chart-2" },
    { name: "Card", value: 400000, percentage: 32, color: "bg-chart-1" },
    { name: "Cash", value: 200000, percentage: 16, color: "bg-chart-5" },
];

const stockByCategory = [
    { name: "ELECTRONICS", value: 2160000, color: "bg-chart-1", percentage: 45 },
    { name: "FOOD & BEV", value: 1200000, color: "bg-chart-4", percentage: 25 },
    { name: "HOME", value: 720000, color: "bg-chart-2", percentage: 15 },
    { name: "APPAREL", value: 480000, color: "bg-chart-5", percentage: 10 },
    { name: "OTHER", value: 240000, color: "bg-muted", percentage: 5 },
];

export default function AnalyticsPage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Advanced Analytics & Sales Reports</h2>
          <p className="text-muted-foreground">Real-time performance metrics and business intelligence for your store in KES.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker />
          <Button>
            <FileDown className="mr-2 h-4 w-4" />
            Export to PDF/Excel
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Sales (KES)"
          value="1,250,000"
          description={<span className="text-chart-2 font-medium">+12.5%</span>}
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Total Orders"
          value="450"
          description={<span className="text-destructive font-medium">-2.1%</span>}
          icon={<ShoppingCart className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Average Order Value"
          value="2,777"
          description={<span className="text-chart-2 font-medium">+5.4%</span>}
          icon={<Wallet className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Stock Value"
          value="4,800,000"
          description={<span className="text-chart-2 font-medium">+0.8%</span>}
          icon={<Package className="h-4 w-4 text-muted-foreground" />}
        />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card className="col-span-full lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Sales by Payment Method</CardTitle>
            <CardDescription>Revenue distribution for the current month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {paymentMethods.map(method => (
                <div key={method.name}>
                    <div className="flex justify-between mb-1 text-sm">
                        <span className="flex items-center gap-2 font-medium">
                            <span className={`inline-block w-2.5 h-2.5 rounded-full ${method.color}`}></span>
                            {method.name}
                        </span>
                        <span className="text-muted-foreground">KES {method.value.toLocaleString()} ({method.percentage}%)</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className={`${method.color} h-2 rounded-full`} style={{width: `${method.percentage}%`}}></div>
                    </div>
                </div>
            ))}
          </CardContent>
        </Card>
        <Card className="col-span-full lg:col-span-3">
          <CardHeader>
            <CardTitle>Category-wise Stock Value</CardTitle>
            <CardDescription>Inventory asset distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-muted rounded-full h-4 flex overflow-hidden mb-6">
              {stockByCategory.map(cat => (
                <div key={cat.name} className={cat.color} style={{ width: `${cat.percentage}%` }}></div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
                {stockByCategory.filter(c => c.name !== 'OTHER').map(cat => (
                    <div key={cat.name} className="flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`}></span>
                            <span className="font-medium">{cat.name}</span>
                        </div>
                        <span className="text-muted-foreground">KES {cat.value.toLocaleString()}</span>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
       <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Top Selling Products</CardTitle>
            <CardDescription>Most popular items by sales volume</CardDescription>
          </div>
          <Button variant="link">View All</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Sales Count</TableHead>
                <TableHead className="text-right">Total Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topProductsData.map((product, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center p-1">
                          <Image src={product.image} alt={product.name} width={32} height={32} className="rounded-sm object-contain" />
                      </div>
                      <span>{product.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell className="text-right">KES {product.unitPrice.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{product.salesCount}</TableCell>
                  <TableCell className="text-right font-bold text-primary">KES {product.totalValue.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
