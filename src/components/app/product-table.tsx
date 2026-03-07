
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
import { PlusCircle, Search, ListFilter, Pencil, Download, Trash2, ChevronLeft, ChevronRight, UploadCloud, Loader2 } from "lucide-react";
import type { Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useFirestore, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase";
import { collection, doc, serverTimestamp } from "firebase/firestore";
import { getStorage, ref as storageRef, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { PlaceHolderImages } from "@/lib/placeholder-images";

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

const getImageHint = (imageUrl: string) => {
    const image = PlaceHolderImages.find(p => p.imageUrl === imageUrl);
    return image ? image.imageHint : 'product';
};

export function ProductTable({ data }: ProductTableProps) {
  const firestore = useFirestore();
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = React.useState("");
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;

  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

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

    // Immediately close dialog.
    handleCloseDialog();
    
    // Show a toast that we are saving. We'll update this toast later.
    const { id: toastId, update: updateToast } = toast({
      title: "Saving product...",
      description: "Your product is being saved in the background.",
    });

    const docRef = editingProduct
      ? doc(firestore, "products", editingProduct.id)
      : doc(collection(firestore, "products"));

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
          updateDocumentNonBlocking(docRef, {
            ...productData,
            updatedAt: serverTimestamp(),
          });
          updateToast({ id: toastId, title: "Product Updated", description: `${productData.name} has been successfully updated.` });
        } else {
          setDocumentNonBlocking(docRef, {
            ...productData,
            id: docRef.id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          updateToast({ id: toastId, title: "Product Added", description: `${productData.name} has been successfully added.` });
        }
    };

    if (imageFile) {
        const storage = getStorage();
        const imagePath = `products/${docRef.id}/${imageFile.name}`;
        const imageRef = storageRef(storage, imagePath);
        const uploadTask = uploadBytesResumable(imageRef, imageFile);

        uploadTask.on('state_changed', 
          (snapshot) => {
            // Optional: Show upload progress in toast
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            updateToast({ id: toastId, title: "Uploading image...", description: `Progress: ${Math.round(progress)}%` });
          }, 
          (error) => {
            updateToast({ id: toastId, variant: 'destructive', title: "Upload Failed", description: error.message });
          }, 
          () => {
            getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
              saveProductData(downloadURL);
            }).catch((error) => {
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
  }

  const filteredData = data.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  React.useEffect(() => {
    setPage(1);
  }, [searchTerm, data]);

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
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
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
                        {paginatedData.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell className="font-medium">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center p-1">
                                        <Image src={product.image} alt={product.name} width={32} height={32} className="rounded-sm object-contain" data-ai-hint={getImageHint(product.image)} />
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
                                <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
            <CardFooter className="justify-between pt-4">
                <div className="text-sm text-muted-foreground">
                    Showing <strong>{Math.min((page - 1) * rowsPerPage + 1, filteredData.length)} - {Math.min(page * rowsPerPage, filteredData.length)}</strong> of <strong>{filteredData.length}</strong> products
                </div>
                <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                </div>
            </CardFooter>
        </Card>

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
    </div>
  );
}


