"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const roleRoutes: Record<string, string> = {
  admin: "/dashboard/admin",
  donor: "/dashboard/donor",
  volunteer: "/dashboard/volunteer",
};

const DashboardPage = () => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const rawRole = (user as { role?: string } | undefined)?.role;
  const role = String(rawRole || "donor").trim().toLowerCase();

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    router.replace(roleRoutes[role] || roleRoutes.donor);
  }, [isPending, user, role, router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <p className="text-sm text-gray-500">Loading dashboard...</p>
    </div>
  );
};

export default DashboardPage;
