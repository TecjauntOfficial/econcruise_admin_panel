"use client";

import {
  Grid3X3,
  Users,
  FileText,
  TrendingUp,
  Settings,
  Menu,
  SidebarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSidebarToggle } from "@/hooks/useSidebarToggle";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";
import Cookies from 'js-cookie';

export default function Sidebar() {
  const { isOpen, setIsOpen, collapsed, setCollapsed } = useSidebarToggle();
  const user = Cookies.get("auth_user")
  const parsedUser = user ? JSON.parse(user) : {};
  const pathname = usePathname()
  const router = useRouter();
  const [hovering, setHovering] = useState(false);
  const showFull = hovering || !collapsed;

  const handleToggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden fixed top-4 left-4 z-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Menu />
      </Button>

      {/* Sidebar */}
      <aside
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        className={cn(
          "fixed top-0 left-0 h-full bg-white border-r shadow-sm z-40 transition-all duration-300 ease-in-out",
          collapsed && !hovering ? "w-16" : "w-64",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0"
        )}
      >
        <div className="p-4 h-full flex flex-col">
          <div className="flex-1">
            {/* Logo */}
            <div className="flex items-center justify-between gap-2 mb-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#04B4DB] rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">💰</span>
                </div>
                {showFull && (
                  <h1 className="text-xl font-semibold text-gray-900">EconCruise</h1>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handleToggleCollapse}
              >
                {collapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </Button>
            </div>

            {/* Nav Links */}
            <nav className="space-y-2">
              {/* <NavItem */}
              {/* onClick={() => router.push("/dashboard")} */}
              {/* icon={<Grid3X3 className="w-5 h-5" />} */}
              {/* label="Dashboard" */}
              {/* showFull={showFull} */}
              {/* active={pathname === "/dashboard"} */}
              {/* /> */}

              <NavItem
                onClick={() => router.push("/siteAdmin/userManagment/")}
                icon={<Users className="w-5 h-5" />}
                label="User Management"
                showFull={showFull}
                active={pathname === "/siteAdmin/userManagment/"}
              />

              <NavItem
                onClick={() => router.push("/siteAdmin/loanManagment/")}
                icon={<FileText className="w-5 h-5" />}
                label="Loan Management (Tracker)"
                showFull={showFull}
                active={pathname === "/siteAdmin/loanManagment/"}
              />

              <NavItem
                onClick={() => router.push("/siteAdmin/platformEarning/")}
                icon={<TrendingUp className="w-5 h-5" />}
                label="Platform Earning"
                showFull={showFull}
                active={pathname === "/siteAdmin/platformEarning/"}
              />

              {/* <NavItem
                onClick={() => router.push("/system-settings")}
                icon={<Settings className="w-5 h-5" />}
                label="System Settings"
                showFull={showFull}
                active={pathname === "/system-settings"}
              /> */}
            </nav>
          </div>

          {/* User Info at Bottom */}
          {showFull && parsedUser?.name && (
            <div className="border-t pt-4 mt-4">
              <div className="flex items-center gap-3 px-2 py-2">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {parsedUser.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {parsedUser.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {parsedUser.role_id === 1 ? "Admin" : "User"}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function NavItem({
  icon,
  label,
  showFull,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  showFull: boolean;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group",
        active && "bg-blue-50 text-[#04B4DB] hover:bg-blue-50"
      )}
    >
      <div className={cn(
        "flex-shrink-0",
        active ? "text-[#04B4DB]" : "text-gray-500 group-hover:text-gray-700"
      )}>
        {icon}
      </div>
      {showFull && (
        <span className={cn(
          "text-sm font-medium",
          active ? "text-[#04B4DB]" : "text-gray-700"
        )}>
          {label}
        </span>
      )}
    </div>
  );
}