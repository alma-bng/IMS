
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuCheckboxItem, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Plus, MoreVertical, Search, ListFilter, FileDown, Briefcase, FileText, BarChart2 } from "lucide-react";
import { KpiCard } from "@/components/app/kpi-card";

// MOCK DATA
const suppliersData = [
  { id: 'sup-001', name: 'Global Logistics Inc.', rating: 4.8, category: 'Shipping & Freight', contact: 'Robert Chen', email: 'r.chen@globallogistics.com', leadTime: '5-7 Days', avatar: 'GL', status: 'Active', totalSpent: 125800.50 },
  { id: 'sup-002', name: 'TechSource Pro', rating: 4.2, category: 'Electronics', contact: 'Sarah Jenkins', email: 's.jenkins@techsource.pro', leadTime: '12-14 Days', avatar: 'TS', status: 'Active', totalSpent: 75300.00 },
  { id: 'sup-003', name: 'Nexus Wholesale', rating: 3.9, category: 'Raw Materials', contact: 'Michael Ross', email: 'm.ross@nexuswholesale.net', leadTime: '2-3 Days', avatar: 'NW', status: 'Review', totalSpent: 15250.75 },
  { id: 'sup-004', name: 'AgriKenya Supplies', rating: 4.5, category: 'Agriculture', contact: 'Grace Mumbi', email: 'grace.m@agrikenya.co.ke', leadTime: '1-2 Days', avatar: 'AS', status: 'Active', totalSpent: 210400.00 },
  { id: 'sup-005', name: 'Pwani Packaging', rating: 4.0, category: 'Packaging', contact: 'David Odhiambo', email: 'd.odhiambo@pwanipack.co.ke', leadTime: '4-6 Days', avatar: 'PP', status: 'On Hold', totalSpent: 45600.00 },
  { id: 'sup-006', name: 'PrintFast Kenya', rating: 3.5, category: 'Printing', contact: 'John Doe', email: 'j.doe@printfast.co.ke', leadTime: '3-5 Days', avatar: 'PK', status: 'Active', totalSpent: 22000.00 },
];

const purchaseOrdersData = [
    { id: '#PO-88219', supplier: 'Global Logistics Inc.', date: 'Oct 24, 2023', total: 12450.00, status: 'Shipped' },
    { id: '#PO-88215', supplier: 'TechSource Pro', date: 'Oct 22, 2023', total: 4820.00, status: 'Received' },
    { id: '#PO-88210', supplier: 'Nexus Wholesale', date: 'Oct 20, 2023', total: 2100.50, status: 'Pending' },
    { id: '#PO-88209', supplier: 'AgriKenya Supplies', date: 'Oct 19, 2023', total: 35000.00, status: 'Received' },
    { id: '#PO-88205', supplier: 'Pwani Packaging', date: 'Oct 18, 2023', total: 8500.00, status: 'Canceled' },
];

// Helper for supplier status badge
const getSupplierStatusBadge = (status: string) => {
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
const getPOStatusBadge = (status: string) => {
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

export default function SuppliersPage() {
  return (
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
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add New Supplier
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
            title="Total Suppliers"
            value="124"
            description="Across all categories"
            icon={<Briefcase className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
            title="Pending Orders"
            value="18"
            description="Awaiting delivery or confirmation"
            icon={<FileText className="h-4 w-4 text-muted-foreground" />}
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
                <Input placeholder="Search by name or category..." className="pl-8" />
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
                  <DropdownMenuCheckboxItem checked>Active</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>In Review</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>On Hold</DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Avg. Lead Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total Spend (KES)</TableHead>
                    <TableHead className="w-[50px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {suppliersData.map((supplier) => (
                    <TableRow key={supplier.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback className="bg-secondary text-secondary-foreground font-bold">{supplier.avatar}</AvatarFallback>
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
                          <span className="font-medium">{supplier.rating}</span>
                        </div>
                      </TableCell>
                       <TableCell>
                        <div>
                            <p className="font-medium">{supplier.contact}</p>
                            <p className="text-xs text-muted-foreground">{supplier.email}</p>
                        </div>
                       </TableCell>
                       <TableCell>{supplier.leadTime}</TableCell>
                       <TableCell>{getSupplierStatusBadge(supplier.status)}</TableCell>
                       <TableCell className="text-right font-mono">{supplier.totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                       <TableCell>
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Create Purchase Order</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>Edit Supplier</DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">Deactivate</DropdownMenuItem>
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
                  Showing <strong>1-6</strong> of <strong>124</strong> suppliers
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1">
                  <Button variant="outline" size="sm">Previous</Button>
                  <Button variant="outline" size="sm">Next</Button>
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
                            {purchaseOrdersData.map(order => (
                                <TableRow key={order.id}>
                                    <TableCell className="font-medium">{order.id}</TableCell>
                                    <TableCell>{order.supplier}</TableCell>
                                    <TableCell>{order.date}</TableCell>
                                    <TableCell className="text-right font-medium">{order.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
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
                        Showing <strong>1-5</strong> of <strong>88</strong> purchase orders
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1">
                        <Button variant="outline" size="sm">Previous</Button>
                        <Button variant="outline" size="sm">Next</Button>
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
  );
}
