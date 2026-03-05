
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Plus, MoreHorizontal } from "lucide-react";
import Link from "next/link";

const suppliersData = [
  { name: 'Global Logistics Inc.', rating: 4.8, category: 'Shipping & Freight', contact: 'Robert Chen', leadTime: '5-7 Days', avatar: 'GL' },
  { name: 'TechSource Pro', rating: 4.2, category: 'Electronics', contact: 'Sarah Jenkins', leadTime: '12-14 Days', avatar: 'TS' },
  { name: 'Nexus Wholesale', rating: 3.9, category: 'Raw Materials', contact: 'Michael Ross', leadTime: '2-3 Days', avatar: 'NW' },
];

const purchaseOrdersData = [
    { id: '#PO-88219', supplier: 'Global Logistics Inc.', date: 'Oct 24, 2023', total: 12450.00, status: 'Shipped' },
    { id: '#PO-88215', supplier: 'TechSource Pro', date: 'Oct 22, 2023', total: 4820.00, status: 'Received' },
    { id: '#PO-88210', supplier: 'Nexus Wholesale', date: 'Oct 20, 2023', total: 2100.50, status: 'Pending' },
];

const getStatusBadge = (status: string) => {
    switch (status) {
        case 'Shipped':
            return <Badge className="bg-blue-100 text-blue-600 border-blue-200 hover:bg-blue-100">Shipped</Badge>;
        case 'Received':
            return <Badge className="bg-green-100 text-green-600 border-green-200 hover:bg-green-100">Received</Badge>;
        case 'Pending':
            return <Badge className="bg-amber-100 text-amber-600 border-amber-200 hover:bg-amber-100">Pending</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}

export default function SuppliersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Supplier Management</h2>
          <p className="text-muted-foreground">Review and manage your network of global supply chain partners.</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add New Supplier
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Suppliers</TabsTrigger>
          <TabsTrigger value="active">Active Orders</TabsTrigger>
          <TabsTrigger value="performance">Past Performance</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="pt-4">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {suppliersData.map((supplier, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-secondary text-secondary-foreground font-bold">{supplier.avatar}</AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">{supplier.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{supplier.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-bold">
                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                      <span>{supplier.rating}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Contact Person</span>
                        <span className="font-medium">{supplier.contact}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Lead Time</span>
                        <Badge variant="outline">{supplier.leadTime}</Badge>
                    </div>
                </CardContent>
                <CardFooter className="flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                  <Button variant="outline" className="w-full">View Details</Button>
                  <Button className="w-full">Create Order</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Recent Purchase Orders</CardTitle>
            </div>
            <Button variant="link" asChild>
                <Link href="#">View All Orders</Link>
            </Button>
        </CardHeader>
        <CardContent>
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
                    {purchaseOrdersData.map(order => (
                        <TableRow key={order.id}>
                            <TableCell className="font-medium">{order.id}</TableCell>
                            <TableCell>{order.supplier}</TableCell>
                            <TableCell>{order.date}</TableCell>
                            <TableCell className="text-right font-medium">{order.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                            <TableCell>{getStatusBadge(order.status)}</TableCell>
                            <TableCell className="text-center">
                                <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
