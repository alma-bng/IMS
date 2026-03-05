
import { products } from "@/lib/data";
import { ProductTable } from "@/components/app/product-table";
import { Button } from "@/components/ui/button";
import { LayoutGrid, HardDrive, Sofa, Shirt, AlertTriangle, XCircle } from 'lucide-react';

export default function InventoryPage() {
  return (
    <div className="grid flex-1 items-start gap-8 p-4 sm:px-6 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
      <aside className="sticky top-20 hidden h-fit md:block">
        <h3 className="mb-4 text-lg font-semibold">Filters</h3>
        <div className="space-y-6">
          <div>
            <h4 className="mb-2 text-sm font-semibold text-muted-foreground">CATEGORY</h4>
            <nav className="flex flex-col space-y-1">
              <Button variant="secondary" className="justify-start gap-2">
                <LayoutGrid className="h-4 w-4" /> All Products
              </Button>
              <Button variant="ghost" className="justify-start gap-2">
                <HardDrive className="h-4 w-4" /> Electronics
              </Button>
              <Button variant="ghost" className="justify-start gap-2">
                <Sofa className="h-4 w-4" /> Furniture
              </Button>
              <Button variant="ghost" className="justify-start gap-2">
                <Shirt className="h-4 w-4" /> Apparel
              </Button>
            </nav>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold text-muted-foreground">INVENTORY STATUS</h4>
            <nav className="flex flex-col space-y-1">
              <Button variant="ghost" className="justify-start gap-2 text-amber-500 hover:text-amber-600">
                <AlertTriangle className="h-4 w-4" /> Low Stock
              </Button>
              <Button variant="ghost" className="justify-start gap-2 text-destructive hover:text-destructive/80">
                <XCircle className="h-4 w-4" /> Out of Stock
              </Button>
            </nav>
          </div>
        </div>
      </aside>
      <main>
        <ProductTable data={products} />
      </main>
    </div>
  );
}
