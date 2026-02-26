import { KpiCard } from "@/components/app/kpi-card";
import { ProductPerformanceChart } from "@/components/app/product-performance-chart";
import { SalesChart } from "@/components/app/sales-chart";
import { sales, products } from "@/lib/data";
import { DollarSign, ShoppingBag, Users, Archive } from "lucide-react";

export default function DashboardPage() {
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalPrice, 0);
  const totalSales = sales.length;
  const totalInventory = products.reduce((sum, product) => sum + product.stock, 0);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          title="Total Revenue" 
          value={`$${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
          description="+20.1% from last month" 
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} 
        />
        <KpiCard 
          title="Sales" 
          value={`+${totalSales.toLocaleString()}`} 
          description="+180.1% from last month" 
          icon={<ShoppingBag className="h-4 w-4 text-muted-foreground" />} 
        />
        <KpiCard 
          title="New Customers" 
          value="+573" 
          description="+201 since last month" 
          icon={<Users className="h-4 w-4 text-muted-foreground" />} 
        />
        <KpiCard 
          title="Total Inventory" 
          value={totalInventory.toLocaleString()} 
          description="Stock across all products" 
          icon={<Archive className="h-4 w-4 text-muted-foreground" />} 
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          <SalesChart salesData={sales} />
        </div>
        <div className="col-span-4 lg:col-span-3">
          <ProductPerformanceChart salesData={sales} />
        </div>
      </div>
    </div>
  );
}
