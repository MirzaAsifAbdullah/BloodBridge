"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const AllBloodDonationRequestsRedirectPage = () => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = String(
    (user as { role?: string } | undefined)?.role || ""
  )
    .trim()
    .toLowerCase();

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    if (role === "admin") {
      router.replace("/dashboard/admin/all-blood-donation-requests");
      return;
    }

    if (role === "volunteer") {
      router.replace("/dashboard/volunteer/all-blood-donation-requests");
      return;
    }

    router.replace("/dashboard");
  }, [isPending, user, role, router]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-sm text-gray-500">
        Redirecting to donation requests...
      </p>
    </div>
  );
};

export default AllBloodDonationRequestsRedirectPage;
