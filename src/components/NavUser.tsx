import { LogOut, Settings, Crown, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useAppDispatch, useAppSelector } from "@/slice/hook";
import { logout } from "@/slice/auth.slice";
import { useNavigate } from "react-router-dom";

export function NavUser() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);

  const firstName = user?.firstName || "";
  const lastName = user?.lastName || "";
  const fullName = `${firstName} ${lastName}`.trim();
  const initials = (firstName?.[0] || "") + (lastName?.[0] || "");

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-10 px-2 sm:px-2.5 rounded-xl flex items-center gap-2.5 hover:bg-accent"
        >
          <Avatar className="h-8 w-8 rounded-lg border border-border shrink-0">
            <AvatarFallback className="rounded-lg bg-primary text-primary-foreground text-xs font-semibold">
              {initials || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="text-left hidden md:block min-w-0 max-w-[140px]">
            <p className="text-sm font-medium text-foreground truncate leading-tight">
              {fullName || "User"}
            </p>
            <p className="text-xs text-muted-foreground truncate leading-tight">
              {user?.email || ""}
            </p>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground hidden md:block shrink-0" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-60 rounded-xl shadow-lg border-border"
        side="bottom"
        align="end"
        sideOffset={8}
      >
        <DropdownMenuLabel className="p-3 font-normal">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 rounded-xl border border-border">
              <AvatarFallback className="rounded-xl bg-primary text-primary-foreground text-sm font-semibold">
                {initials || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">
                {fullName || "User"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.email || ""}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem
            className="gap-2 cursor-pointer text-sm"
            onClick={() => navigate("/setting")}
          >
            <Settings className="w-4 h-4 text-muted-foreground" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem
            className="gap-2 cursor-pointer text-sm"
            onClick={() => navigate("/upgrade")}
          >
            <Crown className="w-4 h-4 text-primary" />
            Upgrade to Pro
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="gap-2 cursor-pointer text-sm text-destructive focus:text-destructive focus:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
