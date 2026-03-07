
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import { Button } from '@/components/ui/button';
import { useAuth as useFirebaseAuth } from "@/firebase";
import { useAuth } from "@/components/app/auth-provider";
import { NAV_ITEMS, ALL_ROLES } from "@/lib/roles";
import { LogOut } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

export function SidebarNav() {
  const pathname = usePathname();
  const { profile, role } = useAuth();
  const auth = useFirebaseAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({ title: 'Signed Out', description: 'You have been successfully signed out.' });
      router.push('/login');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error Signing Out', description: error.message });
    }
  };
  
  if (!role) {
    return null; // Or a loading skeleton
  }

  const accessibleNavItems = NAV_ITEMS.filter(item => item.roles.includes(role));
  const currentRoleDetails = ALL_ROLES.find(r => r.value === role);

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center justify-center p-2 group-data-[collapsible=icon]:p-1">
            <Image src="/assets/IMS_LOGO.png" alt="IMS Logo" width={120} height={120} />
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
              <AvatarImage src="/assets/user.png" alt={profile ? `${profile.firstName} ${profile.lastName}` : 'User Avatar'} />
              <AvatarFallback>{profile?.firstName?.[0]}{profile?.lastName?.[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col text-sm">
              <span className="font-semibold text-foreground">{profile?.firstName} {profile?.lastName}</span>
              <span className="text-xs text-muted-foreground">{currentRoleDetails?.label}</span>
          </div>
            <Button variant="ghost" size="icon" className="ml-auto" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
            </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
