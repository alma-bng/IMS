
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
import { Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";

interface ProductTableProps {
  data: Product[];
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
}

const getStatusBadge = (stock: number) => {
  if (stock === 0) {
    return <Badge className="bg-red-100 text-red-600 border-red-200 hover:bg-red-100 font-medium">Out of Stock</Badge>;
  }
  if (stock < 10) {
    return <Badge className="bg-amber-100 text-amber-600 border-amber-200 hover:bg-amber-100 font-medium">Low Stock</Badge>;
  }
  return <Badge className="bg-green-100 text-green-600 border-green-200 hover:bg-green-100 font-medium">In Stock</Badge>;
};

const getImageHint = (imageUrl: string) => {
  const image = PlaceHolderImages.find(p => p.imageUrl === imageUrl);
  return image ? image.imageHint : 'product';
};

export function ProductTable({ data, onEdit, onDelete }: ProductTableProps) {
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    setPage(1);
  }, [data]);

  const totalPages = Math.ceil(data.length / rowsPerPage);
  const paginatedData = data.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  return (
    <Card>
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
                  <Button variant="ghost" size="icon" onClick={() => onEdit(product)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(product.id)}>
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
          Showing <strong>{Math.min((page - 1) * rowsPerPage + 1, data.length)} - {Math.min(page * rowsPerPage, data.length)}</strong> of <strong>{data.length}</strong> products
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
  );
}
