
"use client";

import React, { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductTableProps {
  data: Product[];
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
  isLoading: boolean;
}

const getStatusBadge = (stock: number) => {
  if (stock > 0) {
    return <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100 font-medium">Active</Badge>;
  }
  return <Badge className="bg-red-100 text-red-600 border-red-200 hover:bg-red-100 font-medium">Out of Stock</Badge>;
};

const getImageHint = (imageUrl: string) => {
  const image = PlaceHolderImages.find(p => p.imageUrl === imageUrl);
  return image ? image.imageHint : 'product';
};

export function ProductTable({ data, onEdit, onDelete, isLoading }: ProductTableProps) {
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  
  useEffect(() => {
    setPage(1);
    setSelectedRows([]);
  }, [data]);

  const totalPages = Math.ceil(data.length / rowsPerPage);
  const paginatedData = data.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked === true) {
      setSelectedRows(paginatedData.map(p => p.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleRowSelect = (productId: string) => {
    setSelectedRows(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const isAllSelected = paginatedData.length > 0 && selectedRows.length === paginatedData.length;
  const isIndeterminate = selectedRows.length > 0 && selectedRows.length < paginatedData.length;


  if (isLoading) {
    return <ProductTableSkeleton />;
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox 
                  checked={isAllSelected || isIndeterminate}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Variant</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map((product) => (
              <TableRow key={product.id} data-state={selectedRows.includes(product.id) ? 'selected' : ''}>
                <TableCell>
                  <Checkbox 
                    checked={selectedRows.includes(product.id)} 
                    onCheckedChange={() => handleRowSelect(product.id)}
                  />
                </TableCell>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center p-1">
                      <Image src={product.image} alt={product.name} width={32} height={32} className="rounded-sm object-contain" data-ai-hint={getImageHint(product.image)} />
                    </div>
                    <span>{product.name}</span>
                  </div>
                </TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{product.sku}</TableCell>
                <TableCell>
                  <div className="font-medium">{(product.stock % 5) + 1}</div>
                  <div className="text-xs text-muted-foreground">Varies on: Size, Color</div>
                </TableCell>
                <TableCell className="font-semibold">KES {product.price.toFixed(2)}</TableCell>
                <TableCell>{getStatusBadge(product.stock)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(product)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDelete(product.id)} className="text-destructive">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="justify-between pt-4">
        <div className="text-sm text-muted-foreground">
          {selectedRows.length > 0 ? `${selectedRows.length} of ${data.length} row(s) selected.` : `Showing ${Math.min((page - 1) * rowsPerPage + 1, data.length)} - ${Math.min(page * rowsPerPage, data.length)} of ${data.length} products`}
        </div>
        <div className="flex items-center space-x-1">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                <ChevronLeft className="h-4 w-4" />
            </Button>
            {[...Array(totalPages)].map((_, i) => (
                (i < 3 || i > totalPages - 4 || Math.abs(page - (i+1)) < 2) ? (
                     <Button key={i} variant={page === i + 1 ? 'default' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setPage(i + 1)}>
                        {i + 1}
                    </Button>
                ) : ( (i === 3 && page > 4) || (i === totalPages - 4 && page < totalPages - 3) ? <span key={i}>...</span> : null)
            ))}
             <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

function ProductTableSkeleton() {
    return (
        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                         <TableRow>
                            <TableHead className="w-12"><Skeleton className="h-5 w-5" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-32" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                            <TableHead className="w-[100px]"><Skeleton className="h-5 w-8" /></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(10)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-5" /></TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <Skeleton className="h-10 w-10" />
                                    <Skeleton className="h-5 w-28" />
                                  </div>
                                </TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
             <CardFooter className="justify-between pt-4">
                <Skeleton className="h-5 w-48" />
                <div className="flex items-center space-x-1">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                </div>
            </CardFooter>
        </Card>
    )
}
