import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  User,
  Palette,
  HardDrive,
  Crown,
  Sun,
  Moon,
  Settings as SettingsIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppSelector } from "@/slice/hook";
import { useTheme } from "@/provider/ThemeProvider";
import { listDocumentsApi } from "@/service/document.service";
import { formatBytes } from "@/types/document.types";
import { cn } from "@/lib/utils";

const Setting: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const { theme, setTheme } = useTheme();

  const docsQuery = useQuery({
    queryKey: ["documents", "usage-settings"],
    queryFn: () => listDocumentsApi({ page: 1, limit: 1 }),
  });

  const firstName = user?.firstName || "";
  const lastName = user?.lastName || "";
  const fullName = `${firstName} ${lastName}`.trim() || "User";
  const initials = (firstName?.[0] || "") + (lastName?.[0] || "");

  const totalDocs = docsQuery.data?.pagination?.total || 0;
  const totalBytes = docsQuery.data?.stats?.totalBytes || 0;
  const storageCapBytes = 50 * 1024 * 1024; // 50 MB workspace display quota
  const storagePct = Math.min(
    100,
    Math.round((totalBytes / storageCapBytes) * 100)
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2.5">
          <SettingsIcon className="w-6 h-6 text-primary" />
          Settings
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">
          Manage your account details, appearance preferences, and storage usage.
        </p>
      </div>

      <Tabs defaultValue="account" className="space-y-6">
        <TabsList className="h-10">
          <TabsTrigger value="account" className="gap-1.5 text-xs sm:text-sm px-4">
            <User className="w-4 h-4" />
            Account
          </TabsTrigger>
          <TabsTrigger value="preferences" className="gap-1.5 text-xs sm:text-sm px-4">
            <Palette className="w-4 h-4" />
            Preferences
          </TabsTrigger>
          <TabsTrigger value="usage" className="gap-1.5 text-xs sm:text-sm px-4">
            <HardDrive className="w-4 h-4" />
            Usage &amp; Limits
          </TabsTrigger>
        </TabsList>

        {/* Account Tab */}
        <TabsContent value="account">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-border bg-background/50">
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar className="h-12 w-12 rounded-xl border border-border">
                    <AvatarFallback className="rounded-xl bg-primary text-primary-foreground font-semibold">
                      {initials || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-foreground truncate">
                      {fullName}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {user?.email || ""}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="capitalize text-xs px-3 py-1">
                  {user?.role || "user"}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm">Full Name</Label>
                  <Input value={fullName} readOnly className="h-10 bg-muted/40" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Email Address</Label>
                  <Input
                    value={user?.email || ""}
                    readOnly
                    className="h-10 bg-muted/40"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Current Plan: Free
                  </p>
                  <p className="text-xs text-muted-foreground">
                    2 MB max file size · Doc Analyzer, AI Assistant &amp; Voice Studio
                  </p>
                </div>
                <Button
                  size="sm"
                  className="rounded-lg gap-1.5"
                  onClick={() => navigate("/upgrade")}
                >
                  <Crown className="w-4 h-4" />
                  Upgrade Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="font-display text-lg">Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Choose how JanshoAI looks across your dashboard workspace.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTheme("dark")}
                  className={cn(
                    "h-auto p-4 justify-start gap-3 rounded-xl",
                    theme === "dark" && "border-primary bg-primary/10 text-primary"
                  )}
                >
                  <Moon className="w-5 h-5" />
                  <div className="text-left">
                    <p className="text-sm font-semibold">Dark Mode</p>
                    <p className="text-xs text-muted-foreground">
                      Deep obsidian-violet workspace
                    </p>
                  </div>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTheme("light")}
                  className={cn(
                    "h-auto p-4 justify-start gap-3 rounded-xl",
                    theme === "light" && "border-primary bg-primary/10 text-primary"
                  )}
                >
                  <Sun className="w-5 h-5" />
                  <div className="text-left">
                    <p className="text-sm font-semibold">Light Mode</p>
                    <p className="text-xs text-muted-foreground">
                      Crisp high-contrast daylight UI
                    </p>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage Tab */}
        <TabsContent value="usage">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Storage &amp; Usage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">
                    Document Storage Used
                  </span>
                  <span className="text-muted-foreground">
                    {formatBytes(totalBytes)} / 50 MB
                  </span>
                </div>
                <Progress value={storagePct} className="h-2" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-border p-4">
                  <p className="text-xs text-muted-foreground">
                    Documents Indexed
                  </p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {totalDocs}
                  </p>
                </div>
                <div className="rounded-xl border border-border p-4">
                  <p className="text-xs text-muted-foreground">
                    Max Upload Size
                  </p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    2 MB / file
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Setting;
