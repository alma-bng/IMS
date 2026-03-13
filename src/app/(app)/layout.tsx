'use client';

import { useAuthContext } from "@/components/app/auth-provider";
import { Sidebar, SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SidebarNav } from "@/components/app/sidebar-nav";
import { Header } from "@/components/app/header";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { ChatWidget } from "@/components/app/chat-widget";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [isUserLoading, user, router]);

  if (isUserLoading || !user) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
      <SidebarProvider>
        <Sidebar>
          <SidebarNav />
        </Sidebar>
        <div className="flex flex-col flex-1">
          <Header />
          <SidebarInset>
              {children}
              <ChatWidget />
          </SidebarInset>
        </div>
      </SidebarProvider>
  );
}
