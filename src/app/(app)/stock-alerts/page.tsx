
import { KpiCard } from "@/components/app/kpi-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, FileText, ArrowRightLeft, ShoppingCart, Plus } from "lucide-react";

const lowStockItems = [
    { name: "Maize Flour 2kg", sku: "MZ-002-KE", currentStock: 5, threshold: 20, unitPrice: 230.00, supplier: "Ungu Group" },
    { name: "Cooking Oil 1L", sku: "CO-110-KE", currentStock: 2, threshold: 15, unitPrice: 310.00, supplier: "Pwani Life" },
    { name: "Sugar 1kg", sku: "SG-011-KE", currentStock: 8, threshold: 10, unitPrice: 155.00, supplier: "Mumias Sugar" },
];

const adjustmentsLog = [
    { date: "Oct 24, 09:15 AM", item: "Salt 500g", quantity: -12, reason: "DAMAGED_GOODS", adjustedBy: "Kevin Mutua", reference: "REF-ADJ-992" },
    { date: "Oct 24, 08:30 AM", item: "Basmati Rice 5kg", quantity: 50, reason: "MANUAL_RESTOCK", adjustedBy: "Sarah Odhiambo", reference: "REF-ADJ-991" },
    { date: "Oct 23, 04:45 PM", item: "Milk 500ml (UHT)", quantity: -4, reason: "EXPIRED_REMOVAL", adjustedBy: "Kevin Mutua", reference: "REF-ADJ-990" },
    { date: "Oct 23, 11:20 AM", item: "Mineral Water 500ml", quantity: 24, reason: "STOCK_COUNT_CORRECTION", adjustedBy: "Admin Root", reference: "REF-ADJ-989" },
];

const getReasonBadge = (reason: string) => {
    switch (reason) {
        case 'DAMAGED_GOODS':
            return <Badge variant="destructive" className="bg-red-100 text-red-600 border-red-200">DAMAGED_GOODS</Badge>;
        case 'MANUAL_RESTOCK':
            return <Badge variant="secondary" className="bg-green-100 text-green-600 border-green-200">MANUAL_RESTOCK</Badge>;
        case 'EXPIRED_REMOVAL':
            return <Badge variant="destructive" className="bg-orange-100 text-orange-600 border-orange-200">EXPIRED_REMOVAL</Badge>;
        case 'STOCK_COUNT_CORRECTION':
            return <Badge variant="outline">STOCK_COUNT_CORRECTION</Badge>;
        default:
            return <Badge variant="outline">{reason}</Badge>;
    }
}


export default function StockAlertsPage() {
    return (
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Stock Alerts & Adjustments</h2>
                    <p className="text-muted-foreground">Monitor inventory levels and record manual stock changes for the Kenyan market.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        New Adjustment
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <KpiCard
                    title="Critical Stock"
                    value="12 Items"
                    description={<span className="text-destructive font-medium">Needs immediate attention</span>}
                    icon={<AlertCircle className="h-6 w-6 text-destructive" />}
                />
                <KpiCard
                    title="Draft Orders"
                    value="4 POs"
                    description={<span>Awaiting approval</span>}
                    icon={<FileText className="h-4 w-4 text-muted-foreground" />}
                />
                <KpiCard
                    title="Daily Adjustments"
                    value="28 Logged"
                    description={<span>Past 24 hours</span>}
                    icon={<ArrowRightLeft className="h-4 w-4 text-muted-foreground" />}
                />
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Low Stock Alerts</CardTitle>
                        <CardDescription>Items that have fallen below their set threshold.</CardDescription>
                    </div>
                    <Badge variant="destructive">Action Required</Badge>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Item Name</TableHead>
                                <TableHead className="text-center">Current Stock</TableHead>
                                <TableHead className="text-center">Threshold</TableHead>
                                <TableHead>Unit Price (KES)</TableHead>
                                <TableHead>Preferred Supplier</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {lowStockItems.map((item) => (
                                <TableRow key={item.sku}>
                                    <TableCell>
                                        <div className="font-medium">{item.name}</div>
                                        <div className="text-sm text-muted-foreground">SKU: {item.sku}</div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant="destructive" className="font-semibold">{item.currentStock} Units</Badge>
                                    </TableCell>
                                    <TableCell className="text-center">{item.threshold} Units</TableCell>
                                    <TableCell>KES {item.unitPrice.toFixed(2)}</TableCell>
                                    <TableCell>{item.supplier}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm">
                                            <ShoppingCart className="mr-2 h-4 w-4" />
                                            Quick Reorder
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Recent Stock Adjustments Log</CardTitle>
                        <CardDescription>A log of all manual changes made to inventory levels.</CardDescription>
                    </div>
                    <Button variant="link">View All History</Button>
                </CardHeader>
                <CardContent>
                <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date & Time</TableHead>
                                <TableHead>Item</TableHead>
                                <TableHead className="text-right">Qty</TableHead>
                                <TableHead>Reason Code</TableHead>
                                <TableHead>Adjusted By</TableHead>
                                <TableHead>Reference</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {adjustmentsLog.map((log) => (
                                <TableRow key={log.reference}>
                                    <TableCell>{log.date}</TableCell>
                                    <TableCell className="font-medium">{log.item}</TableCell>
                                    <TableCell className={`text-right font-bold ${log.quantity > 0 ? 'text-chart-2' : 'text-destructive'}`}>
                                        {log.quantity > 0 ? `+${log.quantity}` : log.quantity}
                                    </TableCell>
                                    <TableCell>{getReasonBadge(log.reason)}</TableCell>
                                    <TableCell>{log.adjustedBy}</TableCell>
                                    <TableCell>{log.reference}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    )
}
