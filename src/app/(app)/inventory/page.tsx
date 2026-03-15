'use client';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ProductTable } from "@/components/app/product-table";
import { Search, Download, PlusCircle, UploadCloud, ListFilter, XCircle } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase, setDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc, serverTimestamp } from "firebase/firestore";
import type { Product } from "@/lib/types";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { getStorage, ref as storageRef, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuCheckboxItem, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const CATEGORIES = ["Electronics", "Furniture", "Apparel", "Food & Beverage", "Home", "Other"];

export default function InventoryPage() {
  const firestore = useFirestore();
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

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

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setImagePreview(product.image);
    } else {
      setEditingProduct(null);
      // Use a deterministic placeholder to prevent potential instability from Math.random()
      const defaultPlaceholder = PlaceHolderImages[0]?.imageUrl || '/assets/placeholder.svg';
      setImagePreview(defaultPlaceholder);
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

    // Close dialog immediately for a responsive feel
    handleCloseDialog();

    // Show initial toast
    const { id: toastId, update: updateToast } = toast({
      title: "Saving product...",
      description: "Your product is being saved in the background.",
    });

    // This function will be called once we have the final image URL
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
        setDocumentNonBlocking(docRef, newProductData, {});
        updateToast({ id: toastId, title: "Product Added", description: `${productData.name} has been successfully added.` });
      }
    };

    // If no new image was selected, save directly with the existing image URL
    if (!imageFile) {
        const imageUrl = imagePreview || PlaceHolderImages[0]?.imageUrl || '/assets/placeholder.svg';
        saveProductData(imageUrl);
        return;
    }

    // If a new image was selected, upload it first
    const storage = getStorage();
    const imagePath = `products/${docRef.id}/${imageFile.name}`;
    const imageStorageRef = storageRef(storage, imagePath);
    const uploadTask = uploadBytesResumable(imageStorageRef, imageFile);

    uploadTask.on('state_changed',
      (snapshot) => { // Progress observer
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (progress < 100) {
            updateToast({ id: toastId, title: "Uploading image...", description: `Progress: ${Math.round(progress)}%` });
        } else {
            updateToast({ id: toastId, title: "Finalizing...", description: "Almost done. Verifying upload." });
        }
      },
      (error) => { // Error observer
        console.error("Upload error:", error);
        updateToast({
          id: toastId,
          variant: 'destructive',
          title: "Upload Failed",
          description: error.message || "Could not upload image. Please check your permissions."
        });
      },
      async () => { // Completion observer
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          saveProductData(downloadURL);
        } catch (error: any) {
          console.error("Get URL error:", error);
          updateToast({
            id: toastId,
            variant: 'destructive',
            title: "Upload Failed",
            description: error.message || "Image uploaded, but failed to get the download URL."
          });
        }
      }
    );
  };

  const handleDelete = (productId: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, "products", productId);
    deleteDocumentNonBlocking(docRef);
    toast({ title: "Product Deleted", description: "The product has been removed from the inventory." });
  };

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    return products.filter(p => {
      const categoryMatch = categoryFilter.length === 0 || categoryFilter.includes(p.category);
      
      const statusMatch = statusFilter.length === 0 || 
        (statusFilter.includes('active') && p.stock > 0) ||
        (statusFilter.includes('out_of_stock') && p.stock === 0) ||
        (statusFilter.includes('low_stock') && p.stock > 0 && p.stock < 10);

      const searchMatch = debouncedSearchTerm ?
        p.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) : true;
        
      return categoryMatch && statusMatch && searchMatch;
    });
  }, [products, categoryFilter, statusFilter, debouncedSearchTerm]);

  const toggleFilter = (filterType: 'category' | 'status', value: string) => {
    const setter = filterType === 'category' ? setCategoryFilter : setStatusFilter;
    const current = filterType === 'category' ? categoryFilter : statusFilter;
    
    setter(current.includes(value) ? current.filter(item => item !== value) : [...current, value]);
  }

  const activeFilters = [...categoryFilter, ...statusFilter];

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-3xl font-bold tracking-tight">Products</h2>
            <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Download className="mr-2 h-4 w-4" /> Export
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Export as CSV</DropdownMenuItem>
                    <DropdownMenuItem>Export as PDF</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button onClick={() => handleOpenDialog()}><PlusCircle className="mr-2 h-4 w-4"/> New Product</Button>
            </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder="Search by product name, SKU, or category..."
                className="w-full rounded-lg bg-background pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-1">
                <ListFilter className="h-3.5 w-3.5" />
                <span>Filters</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={statusFilter.includes('active')} onCheckedChange={() => toggleFilter('status', 'active')}>Active</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={statusFilter.includes('low_stock')} onCheckedChange={() => toggleFilter('status', 'low_stock')}>Low Stock</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={statusFilter.includes('out_of_stock')} onCheckedChange={() => toggleFilter('status', 'out_of_stock')}>Out of Stock</DropdownMenuCheckboxItem>
              <DropdownMenuLabel className='pt-2'>Filter by Category</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {CATEGORIES.map(cat => (
                 <DropdownMenuCheckboxItem key={cat} checked={categoryFilter.includes(cat)} onCheckedChange={() => toggleFilter('category', cat)}>{cat}</DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {activeFilters.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm text-muted-foreground">Active Filters:</p>
            {activeFilters.map(filter => (
              <Badge key={filter} variant="secondary" className="capitalize">
                {filter.replace('_', ' ')}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-4 w-4 ml-1" 
                  onClick={() => {
                    setCategoryFilter(prev => prev.filter(f => f !== filter));
                    setStatusFilter(prev => prev.filter(f => f !== filter));
                  }}>
                  <XCircle className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
            <Button variant="link" size="sm" onClick={() => { setCategoryFilter([]); setStatusFilter([]); }}>Clear all</Button>
          </div>
        )}

        <ProductTable data={filteredProducts} onEdit={handleOpenDialog} onDelete={handleDelete} isLoading={isLoading} />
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
