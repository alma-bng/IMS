
import { Sidebar, SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SidebarNav } from "@/components/app/sidebar-nav";
import { Header } from "@/components/app/header";
import { ChatWidget } from "@/components/app/chat-widget";
import { AuthProvider } from "@/components/app/auth-provider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SidebarProvider>
        <Sidebar>
          <SidebarNav />
        </Sidebar>
        <div className="flex flex-col flex-1">
          <Header />
          <SidebarInset>
              {children}
          </SidebarInset>
          <ChatWidget />
        </div>
      </SidebarProvider>
    </AuthProvider>
  );
}
