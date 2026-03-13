
import {
    BrainCircuit,
    Boxes,
    LayoutDashboard,
    ShoppingCart,
    FileText,
    AreaChart,
    Users,
    Sparkles,
    AlertTriangle,
    Truck,
    Settings,
} from "lucide-react";
import { FC } from "react";

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  INVENTORY_MANAGER: 'inventory_manager',
  CASHIER: 'cashier',
  FINANCE: 'finance',
} as const;

export type UserRole = typeof ROLES[keyof typeof ROLES];

export const ALL_ROLES: {value: UserRole, label: string}[] = [
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    { value: 'inventory_manager', label: 'Inventory Manager' },
    { value: 'cashier', label: 'Cashier' },
    { value: 'finance', label: 'Finance' },
];


type NavItem = {
    href: string;
    icon: FC;
    label: string;
    roles: UserRole[];
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER, ROLES.FINANCE] },
  { href: "/pos", icon: ShoppingCart, label: "POS Terminal", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CASHIER] },
  { href: "/inventory", icon: Boxes, label: "Inventory", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER] },
  { href: "/stock-alerts", icon: AlertTriangle, label: "Stock Alerts", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER] },
  { href: "/reordering", icon: BrainCircuit, label: "Smart Reordering", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER] },
  { href: "/suppliers", icon: Truck, label: "Suppliers", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER, ROLES.FINANCE] },
  { href: "/analytics", icon: AreaChart, label: "Analytics", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FINANCE] },
  { href: "/assistant", icon: Sparkles, label: "AI Assistant", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER, ROLES.FINANCE] },
  { href: "/users", icon: Users, label: "Staff Management", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { href: "/settings", icon: Settings, label: "Settings", roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER, ROLES.CASHIER, ROLES.FINANCE] },
  { href: "/plan", icon: FileText, label: "Project Plan", roles: [ROLES.SUPER_ADMIN] },
];
