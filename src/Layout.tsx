import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { routes } from "./data/sidebarData";
import { NavUser } from "./components/NavUser";
import { ThemeToggle } from "./components/ThemeToggle";
import { Crown } from "lucide-react";
import { useAppSelector } from "@/slice/hook";

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);

  const currentRoute = routes.find((r) => r.url === location.pathname);
  const homeUrl =
    user?.role === "superAdmin" ? "/superDashboard" : "/userDashboard";

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col h-dvh bg-background">
        <header className="flex h-14 sm:h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-3 sm:px-6 sticky top-0 bg-background/95 backdrop-blur-md z-10">
          {/* Left: Sidebar Trigger + Breadcrumb */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground transition-colors" />
            <Separator
              orientation="vertical"
              className="h-5 bg-border data-[orientation=vertical]:h-5"
            />
            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-nowrap">
                <BreadcrumbItem className="hidden sm:inline-flex">
                  <BreadcrumbLink asChild>
                    <Link to={homeUrl} className="text-sm">
                      JanshoAI
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:inline-flex" />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="text-sm sm:text-base font-semibold truncate">
                    {currentRoute ? currentRoute.title : "Dashboard"}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Right: Upgrade shortcut + Theme Toggle + User Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="hidden md:inline-flex h-8 rounded-lg border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 text-xs font-medium gap-1.5"
              onClick={() => navigate("/upgrade")}
            >
              <Crown className="w-3.5 h-3.5" />
              Pro
            </Button>
            <ThemeToggle />
            <NavUser />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
