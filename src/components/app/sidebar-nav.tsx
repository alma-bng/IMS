
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
import Image from "next/image";

import { useAuth } from "@/components/app/auth-provider";
import { NAV_ITEMS, ALL_ROLES, type UserRole } from "@/lib/roles";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";


export function SidebarNav() {
  const pathname = usePathname();
  const { role, setRole } = useAuth();

  const accessibleNavItems = NAV_ITEMS.filter(item => item.roles.includes(role));
  const currentRoleDetails = ALL_ROLES.find(r => r.value === role);

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center justify-center p-2 group-data-[collapsible=icon]:p-1">
            <Image src="/assets/IMS_LOGO.png" alt="IMS Logo" width={80} height={80} />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {accessibleNavItems.map((item) => (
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
              <span className="text-xs text-muted-foreground">{currentRoleDetails?.label}</span>
          </div>
        </div>

        <div className="px-2 pb-2 space-y-1">
            <Label className="text-xs font-medium text-muted-foreground px-1">Switch Role (Dev)</Label>
            <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
                <SelectTrigger className="w-full h-9">
                    <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                    {ALL_ROLES.map(r => (
                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </SidebarFooter>
    </>
  );
}
