"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const roleRoutes: Record<string, string> = {
  admin: "/dashboard/admin/overview",
  donor: "/dashboard/donor/overview",
  volunteer: "/dashboard/volunteer/overview",
};

const DashboardPage = () => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/sign-in");
      return;
    }

    const role = (session.user as { role?: string }).role || "donor";
    router.replace(roleRoutes[role] ?? "/dashboard/donor");
  }, [isPending, session, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <p className="text-sm text-gray-500">Redirecting to your dashboard...</p>
    </div>
  );
};

export default DashboardPage;
