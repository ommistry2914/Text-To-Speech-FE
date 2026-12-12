import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { routes } from "@/data/sidebarData";
import darkLogo from "../assets/images/janshoai-logo-2-bg-dark.png";
import lightLogo from "../assets/images/janshoai-logo-light.png";
import { useAppSelector } from "@/slice/hook";
import { cn } from "@/lib/utils";
import {
  Home,
  FileText,
  Mic,
  Bot,
  Mail,
  Crown,
  ArrowRight,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Home,
  "Doc Analyzer": FileText,
  "AI Assistant": Bot,
  "Voice Studio": Mic,
  "Contact Us": Mail,
};

export function AppSidebar({ ...props }) {
  const user = useAppSelector((state) => state.auth.user);
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const navItems = routes.filter(
    (route) => route.showInNav && route.allowedRoles.includes(user.role)
  );

  const dashboardUrl =
    user.role === "superAdmin" ? "/superDashboard" : "/userDashboard";

  return (
    <Sidebar {...props} className="border-r border-sidebar-border bg-sidebar">
      <div className="h-full flex flex-col bg-sidebar text-sidebar-foreground">
        {/* Brand Logo */}
        <SidebarHeader className="px-4 py-4">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                asChild
                className="hover:bg-sidebar-accent h-11"
              >
                <Link to={dashboardUrl} className="flex items-center">
                  <img
                    src={lightLogo}
                    alt="JanshoAI"
                    className="h-9 w-auto object-contain block dark:hidden"
                  />
                  <img
                    src={darkLogo}
                    alt="JanshoAI"
                    className="h-9 w-auto object-contain hidden dark:block"
                  />
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <Separator className="bg-sidebar-border" />

        {/* Primary Navigation */}
        <SidebarContent className="flex-1 px-3 py-4">
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2.5 mb-2">
              Navigation
            </SidebarGroupLabel>
            <SidebarMenu className="gap-1.5">
              {navItems.map((item) => {
                const Icon = iconMap[item.title] || Home;
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={cn(
                        "h-10 px-3 rounded-xl transition-all",
                        isActive
                          ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground shadow-sm shadow-primary/25"
                          : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
                      )}
                    >
                      <Link
                        to={item.url}
                        className="flex items-center gap-3 text-sm font-medium"
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        {/* Bottom Upgrade to Pro Card (Matches Reference Mockups) */}
        <SidebarFooter className="p-3">
          <Card className="border-primary/25 bg-gradient-to-br from-primary/15 via-card to-card shadow-sm">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                  <Crown className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-foreground">
                  Upgrade to Pro
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Unlock higher limits, faster processing &amp; advanced AI features.
              </p>
              <Button
                size="sm"
                className="w-full h-9 rounded-lg text-xs font-semibold gap-1.5"
                onClick={() => navigate("/upgrade")}
              >
                Upgrade Now
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </CardContent>
          </Card>
        </SidebarFooter>

        <SidebarRail />
      </div>
    </Sidebar>
  );
}
