'use client';

import React from 'react';
import Image from 'next/image';
import { format } from 'date-fns';
import type { SaleItem } from '@/lib/types';

interface ReceiptProps {
  order: {
    id?: string;
    items: SaleItem[];
    totalPrice: number;
    subtotal: number;
    vat: number;
    paymentMethod: string;
    createdAt?: any;
    amountTendered?: number;
    changeDue?: number;
  };
  cashierName?: string;
  storeName?: string;
  storeAddress?: string;
}

export const Receipt = React.forwardRef<HTMLDivElement, ReceiptProps>(({ order, cashierName, storeName, storeAddress }, ref) => {
  if (!order) {
    return <div ref={ref} className="p-4 font-mono text-xs text-black">No order data available.</div>;
  }

  const { id, items, totalPrice, subtotal, vat, paymentMethod, createdAt, amountTendered, changeDue } = order;

  return (
    <div ref={ref} className="bg-white text-black p-4 w-[320px] mx-auto font-mono text-xs printable-receipt">
      <div className="text-center space-y-1 mb-3">
        <Image src="/assets/IMS_LOGO.png" alt="IMS Logo" width={50} height={50} className="mx-auto" />
        <h2 className="text-base font-bold">{storeName || 'IMS Kenya Flagship'}</h2>
        <p>{storeAddress || '123 Biashara St, Nairobi'}</p>
        <p>Tel: +254 700 123 456</p>
      </div>
      
      <div className="border-t border-b border-dashed border-black my-2 py-1 space-y-0.5">
        <div className="flex justify-between">
          <span>Date:</span>
          <span>{format(createdAt ? (createdAt.toDate ? createdAt.toDate() : createdAt) : new Date(), 'dd/MM/yy HH:mm')}</span>
        </div>
        <div className="flex justify-between">
          <span>Receipt No:</span>
          <span>{id || 'N/A'}</span>
        </div>
        <div className="flex justify-between">
          <span>Cashier:</span>
          <span>{cashierName || 'N/A'}</span>
        </div>
      </div>

      <table className="w-full">
        <thead>
          <tr>
            <th className="text-left py-1 font-bold">ITEM</th>
            <th className="text-right font-bold w-[40px]">QTY</th>
            <th className="text-right font-bold w-[70px]">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          {(items || []).map((item, index) => (
            <tr key={index}>
              <td className="text-left py-0.5 align-top pr-2">{item.productName}</td>
              <td className="text-right align-top">{item.quantity}</td>
              <td className="text-right align-top">{(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-dashed border-black mt-2 pt-2">
        <div className="space-y-1">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>KES {subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>VAT (16%):</span>
            <span>KES {vat.toFixed(2)}</span>
          </div>
          <div className="border-t border-black my-1"></div>
          <div className="flex justify-between font-bold text-sm">
            <span>TOTAL:</span>
            <span>KES {totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="border-t border-dashed border-black mt-2 pt-2">
        <div className="space-y-1">
            <div className="flex justify-between">
            <span>Paid via:</span>
            <span>{paymentMethod}</span>
            </div>
            {paymentMethod === 'CASH' && amountTendered !== undefined && changeDue !== undefined && changeDue >= 0 && (
            <>
                <div className="flex justify-between">
                    <span>Tendered:</span>
                    <span>KES {amountTendered.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold">
                    <span>Change:</span>
                    <span>KES {changeDue.toFixed(2)}</span>
                </div>
            </>
            )}
        </div>
      </div>

      <div className="text-center space-y-1 mt-4">
        <p className="font-bold">Thank You for Shopping With Us!</p>
        <p>Goods once sold are not returnable.</p>
      </div>
    </div>
  );
});
Receipt.displayName = 'Receipt';
