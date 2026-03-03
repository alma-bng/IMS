"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrainCircuit, Boxes, LayoutDashboard, ShoppingCart, BarChart, FileText } from "lucide-react";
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

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/inventory", icon: Boxes, label: "Inventory" },
  { href: "/pos", icon: ShoppingCart, label: "POS" },
  { href: "/reordering", icon: BrainCircuit, label: "AI Reordering" },
  { href: "/plan", icon: FileText, label: "Project Plan" },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-3 p-2">
            <div className="p-2 bg-primary rounded-lg">
                <BarChart className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className={cn("text-xl font-semibold text-foreground", "group-data-[collapsible=icon]:hidden")}>IMS</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))}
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
