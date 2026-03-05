
import type { Product, Sale } from '@/lib/types';
import { subDays, formatISO } from 'date-fns';

export const products: Product[] = [
  { id: 'prod-001', sku: 'MS-1029', name: 'Wireless Mouse', category: 'Electronics', stock: 120, price: 3250, supplier: 'TechConnect', image: 'https://picsum.photos/seed/p1/400/400' },
  { id: 'prod-002', sku: 'KB-4040', name: 'Mechanical Keyboard', category: 'Peripherals', stock: 75, price: 11570, supplier: 'GamerGear', image: 'https://picsum.photos/seed/p3/400/400' },
  { id: 'prod-003', sku: 'HB-2001', name: 'USB-C Hub', category: 'Accessories', stock: 200, price: 5850, supplier: 'ConnectAll', image: 'https://picsum.photos/seed/p12/400/400' },
  { id: 'prod-004', sku: 'MN-8822', name: '27" LED Monitor', category: 'Displays', stock: 48, price: 25870, supplier: 'Vision Displays', image: 'https://picsum.photos/seed/p4/400/400' },
  { id: 'prod-005', sku: 'WC-5561', name: '1080p Webcam', category: 'Peripherals', stock: 90, price: 7150, supplier: 'StreamPro', image: 'https://picsum.photos/seed/webcam/400/400' },
  { id: 'prod-006', sku: 'SW-S8', name: 'Smartwatch Series 8', category: 'Electronics', stock: 60, price: 45000, supplier: 'TechGear', image: 'https://picsum.photos/seed/p2/400/400' },
  { id: 'prod-007', sku: 'GH-X', name: 'Gaming Headset', category: 'Gaming', stock: 85, price: 8500, supplier: 'AudioMax Inc.', image: 'https://picsum.photos/seed/headset/400/400' },
  { id: 'prod-008', sku: 'LS-E', name: 'Laptop Stand', category: 'Accessories', stock: 150, price: 2500, supplier: 'ErgoStands', image: 'https://picsum.photos/seed/p11/400/400' },
  { id: 'prod-009', sku: 'A4-P', name: 'A4 Ream Paper', category: 'Office Supplies', stock: 300, price: 650, supplier: 'Paper Co.', image: 'https://picsum.photos/seed/paper/400/400' },
  { id: 'prod-010', sku: 'BS-B', name: 'Bluetooth Speaker', category: 'Audio', stock: 110, price: 6200, supplier: 'SoundWave', image: 'https://picsum.photos/seed/p10/400/400' },
  { id: 'prod-011', sku: 'SS-1TB', name: '1TB Portable SSD', category: 'Accessories', stock: 150, price: 8999, supplier: 'DataSafe', image: 'https://picsum.photos/seed/p6/400/400' },
  { id: 'prod-012', sku: 'CP-W', name: 'Wireless Charging Pad', category: 'Accessories', stock: 200, price: 2999, supplier: 'PowerUp', image: 'https://picsum.photos/seed/p7/400/400' },
];

const mockCustomers = [
  { name: 'Olivia Martin', email: 'olivia.martin@email.com', avatar: 'https://picsum.photos/seed/c1/40/40' },
  { name: 'Jackson Lee', email: 'jackson.lee@email.com', avatar: 'https://picsum.photos/seed/c2/40/40' },
  { name: 'Isabella Nguyen', email: 'isabella.nguyen@email.com', avatar: 'https://picsum.photos/seed/c3/40/40' },
  { name: 'William Kim', email: 'will@email.com', avatar: 'https://picsum.photos/seed/c4/40/40' },
  { name: 'Sofia Davis', email: 'sofia.davis@email.com', avatar: 'https://picsum.photos/seed/c5/40/40' },
];

const generateSalesData = (): Sale[] => {
  const salesData: Sale[] = [];
  const today = new Date();
  for (let i = 0; i < 90; i++) { // Generate data for the last 90 days
    const date = subDays(today, i);
    const salesForDay = Math.floor(Math.random() * 15) + 5; // 5 to 20 sales per day
    for (let j = 0; j < salesForDay; j++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 3) + 1; // 1 to 3 items per sale
      const customer = mockCustomers[Math.floor(Math.random() * mockCustomers.length)];
      salesData.push({
        id: `sale-${i}-${j}`,
        productId: product.id,
        productName: product.name,
        date: formatISO(date),
        quantity: quantity,
        totalPrice: Number((product.price * quantity).toFixed(2)),
        customer: customer,
      });
    }
  }
  return salesData;
};

export const sales: Sale[] = generateSalesData();
