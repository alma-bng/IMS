
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrainCircuit, Boxes, LayoutDashboard, ShoppingCart, FileText, AreaChart, Users, Sparkles, AlertTriangle, Truck, Settings } from "lucide-react";
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import Image from "next/image";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/pos", icon: ShoppingCart, label: "POS Terminal" },
  { href: "/inventory", icon: Boxes, label: "Inventory" },
  { href: "/stock-alerts", icon: AlertTriangle, label: "Stock Alerts" },
  { href: "/reordering", icon: BrainCircuit, label: "Smart Reordering" },
  { href: "/suppliers", icon: Truck, label: "Suppliers" },
  { href: "/analytics", icon: AreaChart, label: "Analytics" },
  { href: "/assistant", icon: Sparkles, label: "Assistant" },
  { href: "/users", icon: Users, label: "Staff Management" },
  { href: "/settings", icon: Settings, label: "Settings" },
  { href: "/plan", icon: FileText, label: "Project Plan" },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center justify-center p-2 group-data-[collapsible=icon]:p-1">
            <Image src="/assets/IMS_LOGO.png" alt="IMS Logo" width={50} height={50} />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <Separator className="my-2" />
        <div className="flex items-center gap-3 p-2">
          <Avatar className="h-9 w-9">
              <AvatarImage src="https://picsum.photos/seed/user/40/40" data-ai-hint="person face" />
              <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div className="flex flex-col text-sm">
              <span className="font-semibold text-foreground">Jane Doe</span>
              <span className="text-xs text-muted-foreground">Store Manager</span>
          </div>
        </div>
      </SidebarFooter>
    </>
  );
}
