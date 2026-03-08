
'use client';

import React, { useEffect } from 'react';
import { useAuthContext } from '@/components/app/auth-provider';
import { useRouter } from 'next/navigation';
import { KpiCard } from "@/components/app/kpi-card";
import { ProductPerformanceChart } from "@/components/app/product-performance-chart";
import { DollarSign, Users, CreditCard, Activity, Download, Loader2 } from "lucide-react";
import { DateRangePicker } from "@/components/app/date-range-picker";
import { RecentSales } from "@/components/app/recent-sales";
import { Button } from "@/components/ui/button";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { Sale } from "@/lib/types";

export default function DashboardPage() {
  const { role, isProfileLoading } = useAuthContext();
  const router = useRouter();
  const firestore = useFirestore();

  const canViewDashboard = !isProfileLoading && role && role !== 'cashier';

  // Only run the query if the user has permission
  const salesRef = useMemoFirebase(() => {
    if (!firestore || !canViewDashboard) return null;
    // Query for all sales, ordered by creation date
    return query(collection(firestore, "sales"), orderBy("createdAt", "desc"));
  }, [firestore, canViewDashboard]);

  const { data: sales, isLoading: salesLoading } = useCollection<Sale>(salesRef);

  useEffect(() => {
    if (!isProfileLoading && role === 'cashier') {
      router.replace('/pos');
    }
  }, [role, isProfileLoading, router]);

  if (isProfileLoading || !canViewDashboard) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const totalRevenue = sales ? sales.reduce((sum, sale) => sum + sale.totalPrice, 0) : 0;
  const totalSales = sales ? sales.length : 0;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker />
          <Button>
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          title="Total Revenue" 
          value={`KES ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
          description="+20.1% from last month" 
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} 
          isLoading={salesLoading}
        />
        <KpiCard 
          title="Subscriptions" 
          value="+2350" 
          description="+180.1% from last month" 
          icon={<Users className="h-4 w-4 text-muted-foreground" />} 
        />
        <KpiCard 
          title="Sales" 
          value={`+${totalSales.toLocaleString()}`} 
          description="+19% from last month" 
          icon={<CreditCard className="h-4 w-4 text-muted-foreground" />}
          isLoading={salesLoading} 
        />
        <KpiCard 
          title="Active Now" 
          value="+573" 
          description="+201 since last hour" 
          icon={<Activity className="h-4 w-4 text-muted-foreground" />} 
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          <ProductPerformanceChart salesData={sales || []} isLoading={salesLoading} />
        </div>
        <div className="col-span-4 lg:col-span-3">
          <RecentSales salesData={sales || []} isLoading={salesLoading} />
        </div>
      </div>
    </div>
  );
}
