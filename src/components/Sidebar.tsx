import { NavLink } from "react-router-dom";
import { LayoutDashboard, ClipboardList, Users, LineChart, Settings, HelpCircle, Hotel } from "lucide-react";

export const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Order Management", href: "/orders", icon: ClipboardList },
  { name: "Guest List", href: "/guests", icon: Users },
  { name: "Analytics", href: "/analytics", icon: LineChart },
];

export const secondaryNavigation = [
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Support", href: "/support", icon: HelpCircle },
];

export function Sidebar() {
  return (
    <div className="hidden md:flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 shrink-0 items-center gap-3 px-6 py-8">
        <Hotel className="h-8 w-8 text-sidebar-foreground" />
        <div className="flex flex-col">
          <span className="text-xl font-bold tracking-tight">Cmpnion</span>
          <span className="text-xs text-sidebar-foreground/70 uppercase tracking-widest font-semibold">Staff Portal</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-between overflow-y-auto px-4 py-4">
        <nav className="flex flex-col gap-1">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`
              }
            >
              <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              {item.name}
            </NavLink>
          ))}
        </nav>
        <nav className="flex flex-col gap-1 mt-auto pb-4">
          {secondaryNavigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`
              }
            >
              <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
