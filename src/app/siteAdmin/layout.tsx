"use client";

import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { SidebarToggleProvider, useSidebarToggle } from "@/hooks/useSidebarToggle";
import React from "react";

function LayoutContent({ children }: { children: React.ReactNode }) {
    const { collapsed } = useSidebarToggle();

    return (
        <div className="flex h-screen w-screen overflow-hidden">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content Area */}
            <div
                className={`
          flex flex-col flex-1 min-w-0
          transition-all duration-300
          ${collapsed ? "md:ml-16" : "md:ml-64"}
        `}
            >
                {/* Navbar (fixed height, no overflow) */}
                <div className="shrink-0 w-full">
                    <Navbar />
                </div>

                {/* Content Area (fills remaining space, scrollable) */}
                <main className="flex-1 min-h-0 overflow-auto p-2 bg-gray-50 
              
                 ">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <SidebarToggleProvider>
            <LayoutContent>{children}</LayoutContent>
        </SidebarToggleProvider>
    );
}
