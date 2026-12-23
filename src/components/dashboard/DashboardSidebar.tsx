"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type Role = "admin" | "donor" | "volunteer";

const roleConfig: Record<Role, { title: string; basePath: string }> = {
  admin: { title: "Admin Dashboard", basePath: "/dashboard/admin/overview" },
  donor: { title: "Donor Dashboard", basePath: "/dashboard/donor/overview" },
  volunteer: {
    title: "Volunteer Dashboard",
    basePath: "/dashboard/volunteer/overview",
  },
};

const DashboardSidebar = ({ role }: { role: Role }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const { title, basePath } = roleConfig[role];

  const profilePath = basePath.replace("/overview", "/profile");

  const links = [
    { label: "Overview", href: basePath, icon: LayoutDashboard },
    { label: "Profile", href: profilePath, icon: UserRound },
  ];

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-red-100">
      {/* Logo + Dashboard Title */}
      <SidebarHeader className="border-b border-red-100">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/" />}
              tooltip="BloodBridge"
            >
              <Image
                src="/logo.png"
                alt="BloodBridge logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-contain"
              />
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-bold text-red-700">
                  BloodBridge
                </span>
                <span className="text-xs text-gray-500">{title}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton
                      render={<Link href={link.href} />}
                      isActive={pathname === link.href}
                      tooltip={link.label}
                      className="hover:bg-red-50 hover:text-red-700 data-active:bg-red-50 data-active:text-red-700"
                    >
                      <Icon />
                      <span>{link.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* User Profile + Logout */}
      <SidebarFooter className="border-t border-red-100">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2 rounded-md p-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0">
              {user?.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.image}
                  alt={user.name || "User avatar"}
                  className="h-8 w-8 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-semibold text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
              )}
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="truncate text-sm font-medium text-gray-900">
                  {user?.name || "User"}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {user?.email || ""}
                </p>
              </div>
            </div>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              tooltip="Logout"
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default DashboardSidebar;
