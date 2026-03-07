'use client';
import React, { useState, useMemo, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ProductTable } from "@/components/app/product-table";
import { LayoutGrid, HardDrive, Sofa, Shirt, AlertTriangle, XCircle, Search, Download, PlusCircle, UploadCloud } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase, setDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc, serverTimestamp } from "firebase/firestore";
import type { Product } from "@/lib/types";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { getStorage, ref as storageRef, uploadBytesResumable, getDownloadURL } from "firebase/storage";

export default function InventoryPage() {
  const firestore = useFirestore();
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'low_stock' | 'out_of_stock' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const productsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);

  const { data: products, isLoading } = useCollection<Product>(productsRef);

  // Dialog and form state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { toast } = useToast();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setImagePreview(product.image);
    } else {
      setEditingProduct(null);
      setImagePreview('/assets/placeholder.svg');
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setEditingProduct(null);
    setIsDialogOpen(false);
    setImageFile(null);
    setImagePreview(null);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firestore) return;

    const formData = new FormData(event.currentTarget);
    const docRef = editingProduct
      ? doc(firestore, "products", editingProduct.id)
      : doc(collection(firestore, "products"));

    handleCloseDialog();
    const { id: toastId, update: updateToast } = toast({
      title: "Saving product...",
      description: "Your product is being saved in the background.",
    });

    const saveProductData = (imageUrl: string) => {
      const productData = {
        name: formData.get('name') as string,
        sku: formData.get('sku') as string,
        category: formData.get('category') as string,
        stock: Number(formData.get('stock')),
        price: Number(formData.get('price')),
        supplier: formData.get('supplier') as string,
        image: imageUrl,
      };

      if (editingProduct) {
        updateDocumentNonBlocking(docRef, { ...productData, updatedAt: serverTimestamp() });
        updateToast({ id: toastId, title: "Product Updated", description: `${productData.name} has been successfully updated.` });
      } else {
        const newProductData = { ...productData, id: docRef.id, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
        setDocumentNonBlocking(docRef, newProductData, {}); // Use empty options for setDoc
        updateToast({ id: toastId, title: "Product Added", description: `${productData.name} has been successfully added.` });
      }
    };

    if (imageFile) {
      const storage = getStorage();
      const imagePath = `products/${docRef.id}/${imageFile.name}`;
      const imageStorageRef = storageRef(storage, imagePath);
      const uploadTask = uploadBytesResumable(imageStorageRef, imageFile);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          updateToast({ id: toastId, title: "Uploading image...", description: `Progress: ${Math.round(progress)}%` });
        },
        (error) => {
          updateToast({ id: toastId, variant: 'destructive', title: "Upload Failed", description: error.message });
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then(saveProductData).catch((error) => {
            updateToast({ id: toastId, variant: 'destructive', title: "Upload Failed", description: "Could not get image URL." });
          });
        }
      );
    } else {
        const imageUrl = editingProduct?.image || '/assets/placeholder.svg';
        saveProductData(imageUrl);
    }
  };

  const handleDelete = (productId: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, "products", productId);
    deleteDocumentNonBlocking(docRef);
    toast({ title: "Product Deleted", description: "The product has been removed from the inventory." });
  };

  const filteredProducts = useMemo(() => products?.filter(p => {
    const categoryMatch = categoryFilter ? p.category === categoryFilter : true;
    const statusMatch = statusFilter ?
      (statusFilter === 'low_stock' ? (p.stock > 0 && p.stock < 10) : p.stock === 0) :
      true;
    const searchMatch = searchTerm ?
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) : true;
    return categoryMatch && statusMatch && searchMatch;
  }) || [], [products, categoryFilter, statusFilter, searchTerm]);

  const handleClearFilters = () => {
    setCategoryFilter(null);
    setStatusFilter(null);
  };

  return (
    <>
      <div className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-4 md:gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
        <aside className="sticky top-[6.5rem] hidden h-fit md:block">
          <h3 className="mb-4 text-lg font-semibold">Filters</h3>
          <div className="space-y-6">
            <div>
              <h4 className="mb-2 text-sm font-semibold text-muted-foreground">CATEGORY</h4>
              <nav className="flex flex-col space-y-1">
                 <Button variant={!categoryFilter && !statusFilter ? "secondary" : "ghost"} className="justify-start gap-2" onClick={handleClearFilters}>
                  <LayoutGrid className="h-4 w-4" /> All Products
                </Button>
                <Button variant={categoryFilter === 'Electronics' ? "secondary" : "ghost"} className="justify-start gap-2" onClick={() => setCategoryFilter(cat => cat === 'Electronics' ? null : 'Electronics')}>
                  <HardDrive className="h-4 w-4" /> Electronics
                </Button>
                <Button variant={categoryFilter === 'Furniture' ? "secondary" : "ghost"} className="justify-start gap-2" onClick={() => setCategoryFilter(cat => cat === 'Furniture' ? null : 'Furniture')}>
                  <Sofa className="h-4 w-4" /> Furniture
                </Button>
                <Button variant={categoryFilter === 'Apparel' ? "secondary" : "ghost"} className="justify-start gap-2" onClick={() => setCategoryFilter(cat => cat === 'Apparel' ? null : 'Apparel')}>
                  <Shirt className="h-4 w-4" /> Apparel
                </Button>
              </nav>
            </div>
            <div>
              <h4 className="mb-2 text-sm font-semibold text-muted-foreground">INVENTORY STATUS</h4>
              <nav className="flex flex-col space-y-1">
                <Button variant={statusFilter === 'low_stock' ? "secondary" : "ghost"} className="justify-start gap-2 text-amber-500 hover:text-amber-600" onClick={() => setStatusFilter(stat => stat === 'low_stock' ? null : 'low_stock')}>
                  <AlertTriangle className="h-4 w-4" /> Low Stock
                </Button>
                <Button variant={statusFilter === 'out_of_stock' ? "secondary" : "ghost"} className="justify-start gap-2 text-destructive hover:text-destructive/80" onClick={() => setStatusFilter(stat => stat === 'out_of_stock' ? null : 'out_of_stock')}>
                  <XCircle className="h-4 w-4" /> Out of Stock
                </Button>
              </nav>
            </div>
          </div>
        </aside>
        <main className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Product Catalog</h2>
                    <p className="text-muted-foreground">Manage your inventory levels, pricing, and product details.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
                    <Button onClick={() => handleOpenDialog()}><PlusCircle className="mr-2 h-4 w-4"/> Add New Product</Button>
                </div>
            </div>
             <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search by product name, SKU, or category..."
                    className="w-full rounded-lg bg-background pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            {isLoading ? <ProductTableSkeleton /> : <ProductTable data={filteredProducts} onEdit={handleOpenDialog} onDelete={handleDelete} />}
        </main>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              <DialogDescription>
                {editingProduct ? "Make changes to your product here." : "Add a new product to your inventory."} Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            <div className="max-h-[70vh] overflow-y-auto p-1 pr-4">
              <div className="grid gap-6 py-4">
                <div className="space-y-2">
                  <Label>Product Image</Label>
                  <div
                    className="w-full aspect-video rounded-md border border-dashed flex items-center justify-center cursor-pointer relative group bg-muted"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {imagePreview ? (
                      <Image src={imagePreview} alt="Product preview" layout="fill" className="object-contain rounded-md p-2" />
                    ) : (
                      <div className="text-center text-muted-foreground">
                        <UploadCloud className="mx-auto h-8 w-8" />
                        <p className="text-sm">Click to upload</p>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-md">
                      <UploadCloud className="h-8 w-8" />
                    </div>
                  </div>
                  <Input ref={fileInputRef} id="image-upload" name="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" name="name" defaultValue={editingProduct?.name} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input id="sku" name="sku" defaultValue={editingProduct?.sku} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" name="category" defaultValue={editingProduct?.category} required />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock</Label>
                    <Input id="stock" name="stock" type="number" defaultValue={editingProduct?.stock} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price (KES)</Label>
                    <Input id="price" name="price" type="number" step="0.01" defaultValue={editingProduct?.price} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier</Label>
                  <Input id="supplier" name="supplier" defaultValue={editingProduct?.supplier} />
                </div>
              </div>
            </div>
            <DialogFooter className="pt-4 border-t">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ProductTableSkeleton() {
    return (
        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                         <TableRow>
                            <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                            <TableHead className="w-[100px]"><Skeleton className="h-5 w-16" /></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
             <CardFooter className="justify-between pt-4">
                <Skeleton className="h-5 w-48" />
                <div className="flex items-center space-x-1">
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-20" />
                </div>
            </CardFooter>
        </Card>
    )
}

    