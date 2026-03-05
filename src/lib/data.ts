
import type { Product, Sale } from '@/lib/types';
import { subDays, formatISO } from 'date-fns';

export const products: Product[] = [
  { id: 'prod-001', name: 'Wireless Headphones', category: 'Electronics', stock: 120, price: 99.99, supplier: 'AudioMax Inc.', image: 'https://picsum.photos/seed/p1/400/400' },
  { id: 'prod-002', name: 'Smartwatch Series 7', category: 'Wearables', stock: 75, price: 399.00, supplier: 'TechGear', image: 'https://picsum.photos/seed/p2/400/400' },
  { id: 'prod-003', name: 'Mechanical Keyboard', category: 'Peripherals', stock: 90, price: 129.50, supplier: 'ClickyKeys Co.', image: 'https://picsum.photos/seed/p3/400/400' },
  { id: 'prod-004', name: '27" 4K Monitor', category: 'Displays', stock: 45, price: 349.99, supplier: 'Vision Displays', image: 'https://picsum.photos/seed/p4/400/400' },
  { id: 'prod-005', name: 'Ergonomic Office Chair', category: 'Furniture', stock: 30, price: 275.00, supplier: 'Comfort Seating', image: 'https://picsum.photos/seed/p5/400/400' },
  { id: 'prod-006', name: '1TB Portable SSD', category: 'Storage', stock: 150, price: 89.99, supplier: 'DataSafe', image: 'https://picsum.photos/seed/p6/400/400' },
  { id: 'prod-007', name: 'Wireless Charging Pad', category: 'Accessories', stock: 200, price: 29.99, supplier: 'PowerUp', image: 'https://picsum.photos/seed/p7/400/400' },
  { id: 'prod-008', name: 'VR Headset Pro', category: 'Gaming', stock: 40, price: 499.00, supplier: 'RealityVerse', image: 'https://picsum.photos/seed/p8/400/400' },
  { id: 'prod-009', name: 'DSLR Camera Kit', category: 'Cameras', stock: 25, price: 899.99, supplier: 'PhotoPro', image: 'https://picsum.photos/seed/p9/400/400' },
  { id: 'prod-010', name: 'Bluetooth Speaker', category: 'Audio', stock: 180, price: 59.99, supplier: 'SoundWave', image: 'https://picsum.photos/seed/p10/400/400' },
  { id: 'prod-011', name: 'Adjustable Laptop Stand', category: 'Accessories', stock: 110, price: 45.50, supplier: 'ErgoStands', image: 'https://picsum.photos/seed/p11/400/400' },
  { id: 'prod-012', name: 'Multi-port USB-C Hub', category: 'Peripherals', stock: 130, price: 65.00, supplier: 'ConnectAll', image: 'https://picsum.photos/seed/p12/400/400' },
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
