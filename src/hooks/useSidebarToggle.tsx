"use client";

import React, { createContext, useContext, useState } from "react";

// Define the shape of the context
type SidebarToggleContextType = {
  isOpen: boolean;
  toggleSidebar: () => void;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
};

// Create the context with proper typing
const SidebarToggleContext = createContext<SidebarToggleContextType | undefined>(undefined);

// Provider to wrap your layout or app
export const SidebarToggleProvider = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false); 

  const toggleSidebar = () => setIsOpen(prev => !prev);

  return (
    <SidebarToggleContext.Provider value={{ isOpen, toggleSidebar, setIsOpen, collapsed, setCollapsed }}>
      {children}
    </SidebarToggleContext.Provider>
  );
};

// Hook to use the context safely
export const useSidebarToggle = () => {
  const context = useContext(SidebarToggleContext);
  if (!context) {
    throw new Error("useSidebarToggle must be used within a SidebarToggleProvider");
  }
  return context;
};
