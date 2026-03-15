'use client';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAuthContext } from '@/components/app/auth-provider';
import { useCollection, useFirestore, useMemoFirebase, setDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking, useDoc } from "@/firebase";
import { collection, doc, serverTimestamp, orderBy, query } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { Supplier, PurchaseOrder, Product, PurchaseOrderItem, StoreSettings } from '@/lib/types';
import jsPDF from 'jspdf';
import { format } from 'date-fns';
import {
  Avatar,
  AvatarFallback
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Star,
  Plus,
  MoreVertical,
  Search,
  ListFilter,
  FileDown,
  Briefcase,
  FileText,
  BarChart2,
  X
} from "lucide-react";
import { KpiCard } from "@/components/app/kpi-card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';


// Helper for supplier status badge
const getSupplierStatusBadge = (status: Supplier['status']) => {
    switch (status) {
        case 'Active':
            return <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100 font-medium">Active</Badge>;
        case 'On Hold':
            return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-100 font-medium">On Hold</Badge>;
        case 'Review':
            return <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100 font-medium">In Review</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}

// Helper for PO status badge
const getPOStatusBadge = (status: PurchaseOrder['status']) => {
    switch (status) {
        case 'Shipped':
            return <Badge className="bg-blue-100 text-blue-600 border-blue-200 hover:bg-blue-100">Shipped</Badge>;
        case 'Received':
            return <Badge className="bg-green-100 text-green-600 border-green-200 hover:bg-green-100">Received</Badge>;
        case 'Pending':
            return <Badge className="bg-amber-100 text-amber-600 border-amber-200 hover:bg-amber-100">Pending</Badge>;
        case 'Canceled':
            return <Badge variant="destructive" className="bg-red-100 text-red-600 border-red-200">Canceled</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}

const getAvatarFallback = (name: string) => name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'S';

export default function SuppliersPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { profile } = useAuthContext();

  // State for supplier dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // State for PO Dialog
  const [isPoDialogOpen, setIsPoDialogOpen] = useState(false);
  const [poSupplier, setPoSupplier] = useState<Supplier | null>(null);
  const [poItems, setPoItems] = useState<PurchaseOrderItem[]>([]);
  const [poTotalAmount, setPoTotalAmount] = useState(0);
  const [newItemProductId, setNewItemProductId] = useState<string | undefined>();
  const newItemQtyRef = useRef<HTMLInputElement>(null);
  const newItemCostRef = useRef<HTMLInputElement>(null);

  // State for search
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  // Data fetching
  const suppliersRef = useMemoFirebase(() => firestore ? query(collection(firestore, 'suppliers'), orderBy('createdAt', 'desc')) : null, [firestore]);
  const { data: suppliers, isLoading: suppliersLoading } = useCollection<Supplier>(suppliersRef);
    
  const purchaseOrdersRef = useMemoFirebase(() => firestore ? query(collection(firestore, 'purchaseOrders'), orderBy('createdAt', 'desc')) : null, [firestore]);
  const { data: purchaseOrders, isLoading: poLoading } = useCollection<PurchaseOrder>(purchaseOrdersRef);
  
  const productsRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
  const { data: products, isLoading: productsLoading } = useCollection<Product>(productsRef);

  const storeSettingsRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'store') : null, [firestore]);
  const { data: storeSettings } = useDoc<StoreSettings>(storeSettingsRef);

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
        setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Calculate PO total
  useEffect(() => {
    const total = poItems.reduce((sum, item) => sum + (item.cost * item.quantity), 0);
    setPoTotalAmount(total);
  }, [poItems]);

  // Supplier Dialog handlers
  const handleOpenDialog = (supplier?: Supplier) => {
    setEditingSupplier(supplier || null);
    setIsDialogOpen(true);
  };
  const handleCloseDialog = () => {
    setEditingSupplier(null);
    setIsDialogOpen(false);
  };

  // PO Dialog Handlers
  const handleOpenPoDialog = (supplier: Supplier) => {
    setPoSupplier(supplier);
    setIsPoDialogOpen(true);
  };
  const handleClosePoDialog = () => {
    setIsPoDialogOpen(false);
    setPoSupplier(null);
    setPoItems([]);
  };

  const handleAddItemToPo = (e: React.FormEvent) => {
      e.preventDefault();
      const productId = newItemProductId;
      const quantity = newItemQtyRef.current?.value;
      const cost = newItemCostRef.current?.value;
      const product = products?.find(p => p.id === productId);

      if (product && quantity && cost && Number(quantity) > 0 && Number(cost) >= 0) {
          const newItem: PurchaseOrderItem = {
              productId: product.id,
              productName: product.name,
              quantity: Number(quantity),
              cost: Number(cost),
          };
          setPoItems(prev => [...prev, newItem]);
          // Reset form
          setNewItemProductId(undefined);
          if(newItemQtyRef.current) newItemQtyRef.current.value = "1";
          if(newItemCostRef.current) newItemCostRef.current.value = "";
      } else {
          toast({ variant: 'destructive', title: "Invalid Item", description: "Please select a product and enter a valid quantity and cost."})
      }
  }

  const handleRemovePoItem = (index: number) => {
      setPoItems(prev => prev.filter((_, i) => i !== index));
  }

  // Form submission handlers
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firestore || !profile) {
        toast({ variant: 'destructive', title: 'Error', description: 'Cannot perform action. Not authenticated.' });
        return;
    }

    const formData = new FormData(event.currentTarget);
    const docRef = editingSupplier
        ? doc(firestore, "suppliers", editingSupplier.id)
        : doc(collection(firestore, "suppliers"));

    const supplierData: Omit<Supplier, 'id' | 'createdAt' | 'rating' | 'totalSpent'> = {
        name: formData.get('name') as string,
        category: formData.get('category') as string,
        contactName: formData.get('contactName') as string,
        contactEmail: formData.get('contactEmail') as string,
        leadTimeDays: Number(formData.get('leadTimeDays')),
        status: formData.get('status') as Supplier['status'],
    };
    
    handleCloseDialog();
    
    if (editingSupplier) {
        updateDocumentNonBlocking(docRef, { ...supplierData });
        toast({ title: "Supplier Updated", description: `${supplierData.name} has been successfully updated.` });

        const auditLogRef = doc(collection(firestore, 'auditLogs'));
        setDocumentNonBlocking(auditLogRef, {
            id: auditLogRef.id,
            actorId: profile.id,
            actorEmail: profile.email,
            action: 'SUPPLIER_UPDATE',
            target: { type: 'Supplier', id: editingSupplier.id, displayName: supplierData.name },
            details: `Updated details for supplier '${supplierData.name}'.`,
            createdAt: serverTimestamp(),
        }, {});

    } else {
        const newSupplierData = {
            ...supplierData,
            id: docRef.id,
            rating: Math.round((Math.random() * 1.5 + 3.5) * 10) / 10,
            totalSpent: 0,
            createdAt: serverTimestamp(),
        };
        setDocumentNonBlocking(docRef, newSupplierData, {});
        toast({ title: "Supplier Added", description: `${supplierData.name} has been successfully added.` });

        const auditLogRef = doc(collection(firestore, 'auditLogs'));
        setDocumentNonBlocking(auditLogRef, {
            id: auditLogRef.id,
            actorId: profile.id,
            actorEmail: profile.email,
            action: 'SUPPLIER_CREATE',
            target: { type: 'Supplier', id: docRef.id, displayName: newSupplierData.name },
            details: `Created new supplier '${newSupplierData.name}'.`,
            createdAt: serverTimestamp(),
        }, {});
    }
  };
    
  const handleCreatePo = () => {
    if (!firestore || !poSupplier || !profile || poItems.length === 0) {
        toast({ variant: 'destructive', title: "Cannot Create PO", description: "Missing supplier info or PO items." });
        return;
    }

    const newPoRef = doc(collection(firestore, 'purchaseOrders'));
    const newPoData: Omit<PurchaseOrder, 'id'> = {
        poNumber: `#PO-${newPoRef.id.substring(0, 6).toUpperCase()}`,
        supplierId: poSupplier.id,
        supplierName: poSupplier.name,
        orderDate: serverTimestamp(),
        totalAmount: poTotalAmount,
        status: 'Pending',
        items: poItems,
        userId: profile.id,
        createdAt: serverTimestamp()
    };
    
    setDocumentNonBlocking(newPoRef, { ...newPoData, id: newPoRef.id }, {});
    
    toast({ title: "Purchase Order Created", description: `${newPoData.poNumber} has been created for ${poSupplier.name}.` });
    handleClosePoDialog();
  };

  const handleDelete = (supplier: Supplier) => {
    if (!firestore || !profile) {
      toast({ variant: 'destructive', title: 'Error', description: 'Cannot perform action. Not authenticated.' });
      return;
    }
    const docRef = doc(firestore, "suppliers", supplier.id);
    deleteDocumentNonBlocking(docRef);
    toast({ title: "Supplier Removed", description: "The supplier has been removed." });

    const auditLogRef = doc(collection(firestore, 'auditLogs'));
    setDocumentNonBlocking(auditLogRef, {
        id: auditLogRef.id,
        actorId: profile.id,
        actorEmail: profile.email,
        action: 'SUPPLIER_DELETE',
        target: { type: 'Supplier', id: supplier.id, displayName: supplier.name },
        details: `Deleted supplier '${supplier.name}'.`,
        createdAt: serverTimestamp(),
    }, {});
  };
  
    const getLogoDataUrl = () => new Promise<string>(async (resolve, reject) => {
        try {
            const logoResponse = await fetch('/assets/IMS_LOGO.png');
            const logoBlob = await logoResponse.blob();
            const reader = new FileReader();
            reader.readAsDataURL(logoBlob);
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        } catch (error) {
            reject(error);
        }
    });

  const handleDownloadPoPdf = async (order: PurchaseOrder) => {
    setIsGeneratingPdf(true);
    const { id: toastId, update: updateToast } = toast({
      title: "Generating PDF...",
      description: `Preparing ${order.poNumber}.`,
    });
    
    try {
      const pdf = new jsPDF();
      const logoDataUrl = await getLogoDataUrl();

      // Header
      pdf.addImage(logoDataUrl, 'PNG', 15, 10, 30, 30);
      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.text("Purchase Order", 200, 30, { align: 'right' });
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(storeSettings?.storeName || 'IMS Kenya Flagship', 200, 40, { align: 'right' });
      pdf.text(storeSettings?.storeAddress || '123 Biashara St, Nairobi', 200, 45, { align: 'right' });

      // PO Details
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text("Vendor:", 15, 70);
      pdf.setFont('helvetica', 'normal');
      pdf.text(order.supplierName, 15, 76);
      
      pdf.setFont('helvetica', 'bold');
      pdf.text("PO Number:", 140, 70);
      pdf.setFont('helvetica', 'normal');
      pdf.text(order.poNumber, 170, 70);
      
      pdf.setFont('helvetica', 'bold');
      pdf.text("Date:", 140, 76);
      pdf.setFont('helvetica', 'normal');
      const orderDate = order.createdAt ? format(order.createdAt.toDate(), 'PPP') : 'N/A';
      pdf.text(orderDate, 170, 76);
      
      // Items Table
      let y = 95;
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text("Product", 15, y);
      pdf.text("Qty", 120, y);
      pdf.text("Unit Cost", 140, y);
      pdf.text("Total", 195, y, { align: 'right' });
      y += 2;
      pdf.line(15, y, 195, y);
      y += 8;
      pdf.setFont('helvetica', 'normal');

      order.items.forEach(item => {
        if (y > 270) { // Add new page if content overflows
            pdf.addPage();
            y = 20;
        }
        pdf.text(item.productName, 15, y);
        pdf.text(item.quantity.toString(), 120, y);
        pdf.text(item.cost.toFixed(2), 140, y);
        pdf.text((item.quantity * item.cost).toFixed(2), 195, y, { align: 'right' });
        y += 7;
      });
      
      y += 5;
      pdf.line(15, y, 195, y);
      y += 8;

      // Total
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text("Grand Total:", 140, y);
      pdf.text(`KES ${order.totalAmount.toFixed(2)}`, 195, y, { align: 'right' });
      
      pdf.save(`PO-${order.poNumber.replace('#', '')}.pdf`);
      
      updateToast({ id: toastId, title: "Download Started", description: "Your PO PDF has started downloading." });
    } catch (error) {
      console.error("Error generating PDF:", error);
      updateToast({ id: toastId, variant: 'destructive', title: 'PDF Export Failed', description: 'An error occurred while generating the PDF.' });
    } finally {
      setIsGeneratingPdf(false);
    }
  };
  
  // Memoized lists
  const filteredSuppliers = useMemo(() => {
    if (!suppliers) return [];
    return suppliers.filter(s =>
        s.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        s.category.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );
  }, [suppliers, debouncedSearchTerm]);

  const pendingOrdersCount = useMemo(() => {
    return purchaseOrders?.filter(po => po.status === 'Pending').length || 0;
  }, [purchaseOrders]);


  return (
    <>
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Supplier Management</h2>
            <p className="text-muted-foreground">Review and manage your network of global supply chain partners.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline">
              <FileDown className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Add New Supplier
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KpiCard
              title="Total Suppliers"
              value={suppliers?.length.toString() || '0'}
              description="Across all categories"
              icon={<Briefcase className="h-4 w-4 text-muted-foreground" />}
              isLoading={suppliersLoading}
          />
          <KpiCard
              title="Pending Orders"
              value={pendingOrdersCount.toString()}
              description="Awaiting delivery or confirmation"
              icon={<FileText className="h-4 w-4 text-muted-foreground" />}
              isLoading={poLoading}
          />
        </div>

        <Tabs defaultValue="suppliers">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
              <TabsTrigger value="suppliers">
                  <Briefcase className="mr-2 h-4 w-4" />
                  Suppliers
              </TabsTrigger>
              <TabsTrigger value="purchase-orders">
                  <FileText className="mr-2 h-4 w-4" />
                  Purchase Orders
              </TabsTrigger>
              <TabsTrigger value="analytics">
                  <BarChart2 className="mr-2 h-4 w-4" />
                  Analytics
              </TabsTrigger>
              <TabsTrigger value="contracts">
                  <Briefcase className="mr-2 h-4 w-4" />
                  Contracts
              </TabsTrigger>
          </TabsList>
          
          <TabsContent value="suppliers" className="pt-4">
            <Card>
              <CardHeader className="flex flex-row items-center gap-4 border-b p-4">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search by name or category..." 
                    className="pl-8"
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
                    <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem>Active</DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem>In Review</DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem>On Hold</DropdownMenuCheckboxItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[250px]">Supplier</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-center">Avg. Lead Time</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Total Spend (KES)</TableHead>
                      <TableHead className="w-[50px] text-right"><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {suppliersLoading ? (
                      [...Array(5)].map((_, i) => (
                        <TableRow key={i}>
                          <TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell>
                        </TableRow>
                      ))
                    ) : filteredSuppliers.map((supplier) => (
                      <TableRow key={supplier.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback className="bg-secondary text-secondary-foreground font-bold">{getAvatarFallback(supplier.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold">{supplier.name}</p>
                              <p className="text-xs text-muted-foreground">{supplier.category}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                            <span className="font-medium">{supplier.rating.toFixed(1)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                              <p className="font-medium">{supplier.contactName}</p>
                              <p className="text-xs text-muted-foreground">{supplier.contactEmail}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">{supplier.leadTimeDays} Days</TableCell>
                        <TableCell className="text-center">{getSupplierStatusBadge(supplier.status)}</TableCell>
                        <TableCell className="text-right font-mono">{supplier.totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleOpenDialog(supplier)}>Edit Supplier</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleOpenPoDialog(supplier)}>Create Purchase Order</DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleDelete(supplier)} className="text-destructive">Delete Supplier</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter className="justify-between pt-6">
                <div className="text-sm text-muted-foreground">
                    Showing <strong>{filteredSuppliers.length}</strong> of <strong>{suppliers?.length || 0}</strong> suppliers
                </div>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="purchase-orders" className="pt-4">
              <Card>
                  <CardHeader>
                      <CardTitle>Recent Purchase Orders</CardTitle>
                      <CardDescription>A log of all purchase orders placed with your suppliers.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Order ID</TableHead>
                                  <TableHead>Supplier</TableHead>
                                  <TableHead>Order Date</TableHead>
                                  <TableHead className="text-right">Total Cost (KES)</TableHead>
                                  <TableHead>Status</TableHead>
                                  <TableHead className="text-center">Actions</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {poLoading ? (
                                  [...Array(5)].map((_, i) => (
                                    <TableRow key={i}>
                                      <TableCell colSpan={6}><Skeleton className="h-10 w-full" /></TableCell>
                                    </TableRow>
                                  ))
                              ) : (purchaseOrders || []).map(order => (
                                  <TableRow key={order.id}>
                                      <TableCell className="font-medium">{order.poNumber}</TableCell>
                                      <TableCell>{order.supplierName}</TableCell>
                                      <TableCell>{order.createdAt ? new Date(order.createdAt.toDate()).toLocaleDateString() : 'N/A'}</TableCell>
                                      <TableCell className="text-right font-medium">{order.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                                      <TableCell>{getPOStatusBadge(order.status)}</TableCell>
                                      <TableCell className="text-center">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                              <Button variant="ghost" size="icon">
                                                <MoreVertical className="h-4 w-4" />
                                              </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem>View Order</DropdownMenuItem>
                                                <DropdownMenuItem>Mark as Received</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDownloadPoPdf(order)} disabled={isGeneratingPdf}>
                                                    <FileDown className="mr-2 h-4 w-4" />
                                                    Download as PDF
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive">Cancel Order</DropdownMenuItem>
                                            </DropdownMenuContent>
                                          </DropdownMenu>
                                      </TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </CardContent>
                  <CardFooter className="justify-between pt-6">
                      <div className="text-sm text-muted-foreground">
                          Showing <strong>{(purchaseOrders || []).length}</strong> of <strong>{(purchaseOrders || []).length}</strong> purchase orders
                      </div>
                  </CardFooter>
              </Card>
          </TabsContent>

          <TabsContent value="analytics" className="pt-4">
              <Card>
                  <CardHeader>
                      <CardTitle>Supplier Analytics</CardTitle>
                      <CardDescription>
                      Detailed performance metrics and analytics for your supply chain partners.
                      </CardDescription>
                  </CardHeader>
                  <CardContent>
                      <div className="flex h-96 items-center justify-center rounded-lg border border-dashed text-center">
                          <div>
                          <BarChart2 className="mx-auto h-12 w-12 text-muted-foreground" />
                          <h3 className="mt-4 text-lg font-semibold">Analytics Coming Soon</h3>
                          <p className="mt-2 text-sm text-muted-foreground">
                              In-depth supplier performance dashboards will be available here.
                          </p>
                          </div>
                      </div>
                  </CardContent>
              </Card>
          </TabsContent>

          <TabsContent value="contracts" className="pt-4">
              <Card>
                  <CardHeader>
                      <CardTitle>Supplier Contracts</CardTitle>
                      <CardDescription>
                      Manage contracts, agreements, and terms with your suppliers.
                      </CardDescription>
                  </CardHeader>
                  <CardContent>
                      <div className="flex h-96 items-center justify-center rounded-lg border border-dashed text-center">
                          <div>
                          <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
                          <h3 className="mt-4 text-lg font-semibold">Contract Management Coming Soon</h3>
                          <p className="mt-2 text-sm text-muted-foreground">
                              A centralized place to store and track your supplier contracts.
                          </p>
                          </div>
                      </div>
                  </CardContent>
              </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* DIALOG FOR EDIT/ADD SUPPLIER */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingSupplier ? "Edit Supplier" : "Add New Supplier"}</DialogTitle>
              <DialogDescription>
                Fill in the details for the supplier. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-6">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input id="name" name="name" defaultValue={editingSupplier?.name} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">Category</Label>
                <Input id="category" name="category" defaultValue={editingSupplier?.category} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contactName" className="text-right">Contact</Label>
                <Input id="contactName" name="contactName" defaultValue={editingSupplier?.contactName} className="col-span-3" required />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contactEmail" className="text-right">Email</Label>
                <Input id="contactEmail" name="contactEmail" type="email" defaultValue={editingSupplier?.contactEmail} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="leadTimeDays" className="text-right">Lead Time</Label>
                <Input id="leadTimeDays" name="leadTimeDays" type="number" defaultValue={editingSupplier?.leadTimeDays} className="col-span-3" placeholder="e.g., 7 (in days)" required />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">Status</Label>
                 <Select name="status" defaultValue={editingSupplier?.status || 'Active'}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="On Hold">On Hold</SelectItem>
                      <SelectItem value="Review">In Review</SelectItem>
                    </SelectContent>
                  </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>Cancel</Button>
              <Button type="submit">Save Supplier</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* DIALOG FOR CREATE PO */}
      <Dialog open={isPoDialogOpen} onOpenChange={handleClosePoDialog}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create Purchase Order</DialogTitle>
            <DialogDescription>
              For supplier: <span className="font-semibold">{poSupplier?.name}</span>
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleAddItemToPo} className="grid grid-cols-12 gap-4 items-end border-b pb-4">
             <div className="col-span-5">
                <Label>Product</Label>
                <Select value={newItemProductId} onValueChange={setNewItemProductId}>
                    <SelectTrigger disabled={productsLoading}>
                        <SelectValue placeholder={productsLoading ? "Loading..." : "Select product"} />
                    </SelectTrigger>
                    <SelectContent>
                        {products?.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <div className="col-span-2">
                <Label>Quantity</Label>
                <Input ref={newItemQtyRef} type="number" defaultValue="1" min="1" />
            </div>
            <div className="col-span-3">
                <Label>Cost per Item (KES)</Label>
                <Input ref={newItemCostRef} type="number" placeholder="e.g. 150.00" />
            </div>
            <div className="col-span-2">
                <Button type="submit" className="w-full">Add Item</Button>
            </div>
          </form>

          <div className="space-y-2">
            <h4 className="font-medium">Order Items</h4>
            <ScrollArea className="h-48">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="w-24 text-right">Quantity</TableHead>
                    <TableHead className="w-32 text-right">Cost/Item</TableHead>
                    <TableHead className="w-32 text-right">Subtotal</TableHead>
                    <TableHead className="w-12 text-right"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {poItems.length > 0 ? poItems.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.productName}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{item.cost.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-semibold">{(item.quantity * item.cost).toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemovePoItem(index)}>
                            <X className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground h-24">No items added yet.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>

          <div className="flex justify-end items-center gap-4 pt-4 border-t">
              <span className="text-muted-foreground">Total Order Amount:</span>
              <span className="text-2xl font-bold">KES {poTotalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClosePoDialog}>Cancel</Button>
            <Button type="button" onClick={handleCreatePo} disabled={poItems.length === 0}>Create Purchase Order</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
