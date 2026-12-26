"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Droplets,
  HeartHandshake,
  History,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  UserRound,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { notifyError, notifyRed } from "@/lib/toast";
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

export type DashboardRole = "admin" | "donor" | "volunteer";

const roleConfig: Record<
  DashboardRole,
  {
    title: string;
    links: { label: string; href: string; icon: typeof LayoutDashboard }[];
  }
> = {
  admin: {
    title: "Admin Dashboard",
    links: [
      { label: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
      {
        label: "All Users",
        href: "/dashboard/admin/all-users",
        icon: Users,
      },
      {
        label: "All Blood Donation Requests",
        href: "/dashboard/admin/all-blood-donation-requests",
        icon: Droplets,
      },
      {
        label: "Donate",
        href: "/dashboard/admin/donate",
        icon: HeartHandshake,
      },
      {
        label: "Donation History",
        href: "/dashboard/admin/donations",
        icon: History,
      },
      { label: "Profile", href: "/dashboard/admin/profile", icon: UserRound },
    ],
  },
  donor: {
    title: "Donor Dashboard",
    links: [
      { label: "Dashboard", href: "/dashboard/donor", icon: LayoutDashboard },
      {
        label: "My Donation Requests",
        href: "/dashboard/donor/my-donation-requests",
        icon: ClipboardList,
      },
      {
        label: "Create Donation Request",
        href: "/dashboard/donor/create-donation-request",
        icon: PlusCircle,
      },
      {
        label: "Donate",
        href: "/dashboard/donor/donate",
        icon: HeartHandshake,
      },
      {
        label: "Donation History",
        href: "/dashboard/donor/donations",
        icon: History,
      },
      { label: "Profile", href: "/dashboard/donor/profile", icon: UserRound },
    ],
  },
  volunteer: {
    title: "Volunteer Dashboard",
    links: [
      {
        label: "Dashboard",
        href: "/dashboard/volunteer",
        icon: LayoutDashboard,
      },
      {
        label: "All Blood Donation Requests",
        href: "/dashboard/volunteer/all-blood-donation-requests",
        icon: Droplets,
      },
      {
        label: "Create Donation Request",
        href: "/dashboard/volunteer/create-donation-request",
        icon: PlusCircle,
      },
      {
        label: "Donate",
        href: "/dashboard/volunteer/donate",
        icon: HeartHandshake,
      },
      {
        label: "Donation History",
        href: "/dashboard/volunteer/donations",
        icon: History,
      },
      { label: "Profile", href: "/dashboard/volunteer/profile", icon: UserRound },
    ],
  },
};

const DashboardSidebar = ({ role }: { role: DashboardRole }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const { title, links } = roleConfig[role];

  const handleLogout = async () => {
    try {
      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(error.message || "Failed to log out");
      }

      notifyRed("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch (err) {
      notifyError(err instanceof Error ? err.message : "Failed to log out");
    }
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-red-100">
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
