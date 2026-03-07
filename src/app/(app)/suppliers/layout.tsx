
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, BarChart2, Briefcase } from 'lucide-react';

export default function SuppliersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid flex-1 items-start gap-8 p-4 sm:px-6 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
      <aside className="sticky top-20 hidden h-fit md:block">
        <h3 className="mb-4 text-sm font-semibold text-muted-foreground tracking-wider">MANAGEMENT</h3>
        <Card className="mb-4">
            <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-sm">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Suppliers</span>
                    <span className="font-bold">124</span>
                </div>
                <div className="flex justify-between mt-2">
                    <span className="text-muted-foreground">Pending Orders</span>
                    <span className="font-bold">18</span>
                </div>
            </CardContent>
        </Card>
        <div className="space-y-2">
            <Button variant="secondary" className="w-full justify-start gap-2">
              <Briefcase className="h-4 w-4" /> Suppliers List
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-2">
              <FileText className="h-4 w-4" /> Purchase Orders
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-2">
              <BarChart2 className="h-4 w-4" /> Analytics
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-2">
              <Briefcase className="h-4 w-4" /> Contracts
            </Button>
        </div>
      </aside>
      <main>
        {children}
      </main>
    </div>
  );
}
