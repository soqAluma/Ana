import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./sidebar";
import { useLocation } from "wouter";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  
  // Get page title from route
  const getPageTitle = () => {
    switch (location) {
      case "/dashboard": return "Dashboard";
      case "/create-payment": return "Create Payment";
      case "/transactions": return "Transactions";
      case "/settings": return "Settings";
      case "/admin": return "Admin Panel";
      default: return "";
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen w-full flex bg-background">
        <AppSidebar />
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          {/* Header area - subtle gradient or solid */}
          <header className="h-[60px] flex items-center px-6 border-b border-border/40 bg-card/30 backdrop-blur-sm z-10 sticky top-0">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-accent/50 text-muted-foreground hover:text-foreground" />
              <div className="h-4 w-px bg-border/50 hidden sm:block"></div>
              <h1 className="font-medium text-sm text-muted-foreground hidden sm:block">{getPageTitle()}</h1>
            </div>
          </header>
          
          <div className="flex-1 overflow-auto bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
            <div className="p-6 md:p-8 max-w-7xl mx-auto w-full">
              {children}
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
