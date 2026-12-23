import React from "react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const VolunteerLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <DashboardSidebar role="volunteer" />
        <SidebarInset>
          <header className="flex h-14 items-center gap-2 border-b border-red-100 bg-white px-4">
            <SidebarTrigger className="text-red-700 hover:bg-red-50" />
            <span className="text-sm font-medium text-gray-600">
              Volunteer Dashboard
            </span>
          </header>
          <div className="flex-1 bg-gray-50 p-4 sm:p-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
};

export default VolunteerLayout;
