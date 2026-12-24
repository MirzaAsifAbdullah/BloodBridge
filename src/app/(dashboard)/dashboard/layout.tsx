"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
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

const roleHomeRoutes: Record<DashboardRole, string> = {
  admin: "/dashboard/admin",
  donor: "/dashboard/donor",
  volunteer: "/dashboard/volunteer",
};

const getRequiredRole = (pathname: string): DashboardRole | null => {
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/volunteer")) return "volunteer";
  if (pathname.startsWith("/dashboard/donor")) return "donor";
  return null;
};

const normalizeRole = (role: unknown): DashboardRole | null => {
  const value = String(role || "").trim().toLowerCase();
  if (value === "admin" || value === "volunteer" || value === "donor") {
    return value;
  }
  return null;
};

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const actualRole = normalizeRole(
    (user as { role?: string } | undefined)?.role
  );
  const requiredRole = getRequiredRole(pathname);

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    // Role-specific dashboards are only for that role.
    if (requiredRole && actualRole !== requiredRole) {
      router.replace(actualRole ? roleHomeRoutes[actualRole] : "/dashboard");
    }
  }, [isPending, user, actualRole, requiredRole, router]);

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Checking your access...</p>
      </div>
    );
  }

  if (requiredRole && actualRole !== requiredRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Redirecting to your dashboard...</p>
      </div>
    );
  }

  const role = requiredRole ?? actualRole ?? "donor";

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
