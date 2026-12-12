export interface SidebarNavItem {
  title: string;
  url: string;
  allowedRoles: string[];
  showInNav?: boolean;
}

export const routes: SidebarNavItem[] = [
  {
    title: "Home",
    url: "/userDashboard",
    allowedRoles: ["user"],
    showInNav: true,
  },
  {
    title: "Home",
    url: "/superDashboard",
    allowedRoles: ["superAdmin"],
    showInNav: true,
  },
  {
    title: "Doc Analyzer",
    url: "/docAnalyzer",
    allowedRoles: ["superAdmin", "user"],
    showInNav: true,
  },
  {
    title: "AI Assistant",
    url: "/aiAssistant",
    allowedRoles: ["superAdmin", "user"],
    showInNav: true,
  },
  {
    title: "Voice Studio",
    url: "/voiceStudio",
    allowedRoles: ["superAdmin", "user"],
    showInNav: true,
  },
  {
    title: "Contact Us",
    url: "/contactUs",
    allowedRoles: ["superAdmin", "user"],
    showInNav: true,
  },
  {
    title: "Upgrade to Pro",
    url: "/upgrade",
    allowedRoles: ["superAdmin", "user"],
    showInNav: false,
  },
  {
    title: "Settings",
    url: "/setting",
    allowedRoles: ["superAdmin", "user"],
    showInNav: false,
  },
];
