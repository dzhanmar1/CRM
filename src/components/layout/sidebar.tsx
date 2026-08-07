"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, NAV_SECTIONS } from "@/lib/constants";
import {
  LayoutDashboard, UserPlus, Handshake, Users, Building2,
  CheckSquare, Truck, Route, Ship, FileText, Receipt,
  BarChart3, Settings, ChevronLeft, ChevronRight, Package,
  LogOut, Bell, Search,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard size={20} />,
  UserPlus: <UserPlus size={20} />,
  Handshake: <Handshake size={20} />,
  Users: <Users size={20} />,
  Building2: <Building2 size={20} />,
  CheckSquare: <CheckSquare size={20} />,
  Truck: <Truck size={20} />,
  Route: <Route size={20} />,
  Ship: <Ship size={20} />,
  FileText: <FileText size={20} />,
  Receipt: <Receipt size={20} />,
  BarChart3: <BarChart3 size={20} />,
  Settings: <Settings size={20} />,
};

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  // Group nav items by section
  const sections = Object.entries(NAV_SECTIONS).map(([key, label]) => ({
    key,
    label,
    items: NAV_ITEMS.filter((item) => item.section === key),
  })).filter(s => s.items.length > 0);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 ease-in-out",
        collapsed ? "w-[68px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-sidebar-border px-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Package className="h-5 w-5 text-primary" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-base font-bold gradient-text">LogiCRM</span>
              <span className="text-[10px] text-muted-foreground -mt-0.5">
                Logistics Platform
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {sections.map((section) => (
          <div key={section.key}>
            {!collapsed && (
              <h3 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                {section.label}
              </h3>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-primary shadow-sm"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                      )}
                      title={collapsed ? item.title : undefined}
                    >
                      <span
                        className={cn(
                          "flex-shrink-0 transition-colors",
                          isActive
                            ? "text-sidebar-primary"
                            : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/80"
                        )}
                      >
                        {iconMap[item.icon]}
                      </span>
                      {!collapsed && <span>{item.title}</span>}
                      {isActive && (
                        <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary status-dot-pulse" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-sidebar-border p-3 space-y-1">
        <button
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          title="Выйти"
        >
          <LogOut size={20} />
          {!collapsed && <span>Выйти</span>}
        </button>
      </div>

      {/* Collapse button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-sidebar-border bg-sidebar text-muted-foreground shadow-sm transition-colors hover:bg-sidebar-accent hover:text-foreground"
        title={collapsed ? "Развернуть" : "Свернуть"}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  );
}
