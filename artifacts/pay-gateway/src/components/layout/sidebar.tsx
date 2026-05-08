import { Link, useLocation } from "wouter";
import { LayoutDashboard, Settings, PlusCircle, List, Shield, LogOut, Loader2 } from "lucide-react";
import { useUser, useClerk } from "@clerk/react";
import { useGetMyMerchant, getGetMyMerchantQueryKey } from "@workspace/api-client-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();
  
  const { data: merchant, isLoading } = useGetMyMerchant(undefined, {
    query: {
      queryKey: getGetMyMerchantQueryKey(),
      enabled: !!user,
    }
  });

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name.slice(0, 2).toUpperCase();
  };

  const navItems = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: "Create Payment", url: "/create-payment", icon: PlusCircle },
    { title: "Transactions", url: "/transactions", icon: List },
    { title: "Settings", url: "/settings", icon: Settings },
  ];

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="border-b border-border/50 py-4 px-6 flex flex-row items-center gap-3 h-[60px]">
        <img src={`${import.meta.env.BASE_URL.replace(/\/$/, "")}/logo.svg`} alt="PayGateway Logo" className="w-6 h-6 text-primary" />
        <span className="font-semibold tracking-tight text-lg group-data-[collapsible=icon]:hidden">PayGateway</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Merchant</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url} tooltip={item.title}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {merchant?.isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Administration</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={location === "/admin"} tooltip="Admin Panel">
                    <Link href="/admin">
                      <Shield />
                      <span>Admin Panel</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t border-border/50 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center p-2">
             <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="flex flex-col gap-4 group-data-[collapsible=icon]:items-center">
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9 border border-border/50 shadow-sm">
                <AvatarImage src={user?.imageUrl} alt={user?.fullName || "User"} />
                <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">
                  {getInitials(merchant?.shopName || user?.fullName || user?.emailAddresses[0]?.emailAddress)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-medium leading-none truncate">
                  {merchant?.shopName || "Set up store"}
                </span>
                <span className="text-xs text-muted-foreground truncate mt-1">
                  {user?.primaryEmailAddress?.emailAddress}
                </span>
              </div>
            </div>
            <button 
              onClick={() => signOut()}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group-data-[collapsible=icon]:justify-center"
            >
              <LogOut className="h-4 w-4" />
              <span className="group-data-[collapsible=icon]:hidden">Sign Out</span>
            </button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
