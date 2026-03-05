
"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusCircle, Search, ListFilter, Pencil, Download } from "lucide-react";
import type { Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

interface ProductTableProps {
  data: Product[];
}

const getStatusBadge = (stock: number) => {
    if (stock === 0) {
        return <Badge className="bg-red-100 text-red-600 border-red-200 hover:bg-red-100 font-medium">Out of Stock</Badge>
    }
    if (stock < 10) {
        return <Badge className="bg-amber-100 text-amber-600 border-amber-200 hover:bg-amber-100 font-medium">Low Stock</Badge>
    }
    return <Badge className="bg-green-100 text-green-600 border-green-200 hover:bg-green-100 font-medium">In Stock</Badge>
}

export function ProductTable({ data: initialData }: ProductTableProps) {
  const [data, setData] = React.useState<Product[]>(initialData);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const { toast } = useToast();
  
  const displayData = [
      { id: 'prod-006', sku: 'SW-502-BLK', name: 'Smartwatch Gen 5', category: 'Electronics', stock: 124, price: 299.00, supplier: 'TechGear', image: 'https://picsum.photos/seed/p2/40/40' },
      { id: 'prod-custom-1', sku: 'SH-110-RED', name: 'Aero Running Shoes', category: 'Apparel', stock: 8, price: 85.50, supplier: 'FootWorks', image: 'https://picsum.photos/seed/shoes/40/40' },
      { id: 'prod-custom-2', sku: 'FN-334-WHT', name: 'Ergo Office Chair', category: 'Furniture', stock: 42, price: 450.00, supplier: 'OfficeMax', image: 'https://picsum.photos/seed/p5/40/40' },
      { id: 'prod-001', sku: 'EL-900-PRM', name: 'Premium Headphones', category: 'Electronics', stock: 0, price: 199.99, supplier: 'TechConnect', image: 'https://picsum.photos/seed/p1/40/40' },
      { id: 'prod-custom-3', sku: 'EL-550-WHT', name: 'Phone X Pro', category: 'Electronics', stock: 15, price: 999.00, supplier: 'GadgetCo', image: 'https://picsum.photos/seed/phone/40/40' },
  ];

  const handleOpenDialog = (product?: Product | (typeof displayData)[0]) => {
    // This is a temporary workaround to make the dialog work with the mock data
    const productData = product ? {
        ...product,
        id: product.id || '',
        image: product.image || '',
        supplier: product.supplier || '',
    } : null
    setEditingProduct(productData as Product | null);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setEditingProduct(null);
    setIsDialogOpen(false);
  };
  
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const newProductData = Object.fromEntries(formData.entries()) as Omit<Product, 'id' | 'image' | 'price' | 'stock'> & { id?: string, price: string, stock: string };

    if (editingProduct) {
      const updatedProduct: Product = { 
          ...editingProduct, 
          ...newProductData, 
          price: Number(newProductData.price), 
          stock: Number(newProductData.stock),
      };
      setData(data.map(p => p.id === editingProduct.id ? updatedProduct : p));
      toast({ title: "Product Updated", description: `${updatedProduct.name} has been successfully updated.` });
    } else {
      const newProduct: Product = { 
        ...newProductData, 
        id: `prod-${Date.now()}`, 
        image: 'https://picsum.photos/seed/new/400/400', 
        price: Number(newProductData.price), 
        stock: Number(newProductData.stock),
      };
      setData([newProduct, ...data]);
      toast({ title: "Product Added", description: `${newProduct.name} has been successfully added.` });
    }
    handleCloseDialog();
  };

  return (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Product Catalog</h2>
                <p className="text-muted-foreground">Manage your inventory levels, pricing, and product details</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
                <Button onClick={() => handleOpenDialog()}><PlusCircle className="mr-2 h-4 w-4"/> Add New Product</Button>
            </div>
        </div>
        <Card>
            <CardHeader className="border-b p-4">
                <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                        type="search"
                        placeholder="Search by product name, SKU, or category..."
                        className="w-full rounded-lg bg-background pl-8"
                        />
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="gap-1">
                            <ListFilter className="h-3.5 w-3.5" />
                            <span>Filter</span>
                        </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem checked>
                            In Stock
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem>Low Stock</DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem>
                            Out of Stock
                        </DropdownMenuCheckboxItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Product Name</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Stock Level</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right w-[100px]">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {displayData.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell className="font-medium">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center p-1">
                                        <Image src={product.image} alt={product.name} width={32} height={32} className="rounded-sm object-contain" />
                                    </div>
                                    <span>{product.name}</span>
                                </div>
                            </TableCell>
                            <TableCell>{product.sku}</TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell>{product.stock}</TableCell>
                            <TableCell>KES {product.price.toFixed(2)}</TableCell>
                            <TableCell>{getStatusBadge(product.stock)}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(product)}>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
            <CardFooter className="justify-between">
                <div className="text-sm text-muted-foreground">
                    Showing <strong>5</strong> of <strong>1,248</strong> products
                </div>
                <div className="flex items-center space-x-1">
                    <Button variant="outline" size="sm">Previous</Button>
                    <Button variant="default" size="sm">1</Button>
                    <Button variant="outline" size="sm">2</Button>
                    <Button variant="outline" size="sm">Next</Button>
                </div>
            </CardFooter>
        </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              <DialogDescription>
                {editingProduct ? "Make changes to your product here." : "Add a new product to your inventory."} Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input id="name" name="name" defaultValue={editingProduct?.name} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="sku" className="text-right">SKU</Label>
                <Input id="sku" name="sku" defaultValue={editingProduct?.sku} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">Category</Label>
                <Input id="category" name="category" defaultValue={editingProduct?.category} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="stock" className="text-right">Stock</Label>
                <Input id="stock" name="stock" type="number" defaultValue={editingProduct?.stock} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">Price</Label>
                <Input id="price" name="price" type="number" step="0.01" defaultValue={editingProduct?.price} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="supplier" className="text-right">Supplier</Label>
                <Input id="supplier" name="supplier" defaultValue={editingProduct?.supplier} className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
