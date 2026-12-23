"use client";

import React from "react";
import { usePathname } from "next/navigation";
import DashboardSidebar, {
  type DashboardRole,
} from "@/components/dashboard/DashboardSidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const roleTitles: Record<DashboardRole, string> = {
  admin: "Admin Dashboard",
  donor: "Donor Dashboard",
  volunteer: "Volunteer Dashboard",
};

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();

  const isAdminRoute =
    pathname.startsWith("/dashboard/admin") ||
    pathname === "/dashboard/all-users" ||
    pathname.startsWith("/dashboard/all-users/");

  const role: DashboardRole = isAdminRoute
    ? "admin"
    : pathname.startsWith("/dashboard/volunteer")
      ? "volunteer"
      : "donor";

  return (
    <TooltipProvider>
      <SidebarProvider>
        <DashboardSidebar role={role} />
        <SidebarInset>
          <header className="flex h-14 items-center gap-2 border-b border-red-100 bg-white px-4">
            <SidebarTrigger className="text-red-700 hover:bg-red-50" />
            <span className="text-sm font-medium text-gray-600">
              {roleTitles[role]}
            </span>
          </header>
          <div className="flex-1 bg-gray-50 p-4 sm:p-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
};

export default DashboardLayout;
