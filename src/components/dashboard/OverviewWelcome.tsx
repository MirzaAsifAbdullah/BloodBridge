"use client";

import { useSyncExternalStore } from "react";
import { HeartPulse } from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Role = "admin" | "donor" | "volunteer";

const roleLabels: Record<Role, string> = {
  admin: "Admin",
  donor: "Donor",
  volunteer: "Volunteer",
};

const getGreeting = (hour: number) => {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

// Read the time only on the client so prerendering never calls new Date()
const subscribe = () => () => {};
const getClientGreeting = () => getGreeting(new Date().getHours());
const getServerGreeting = () => "Welcome";

const OverviewWelcome = ({ role }: { role: Role }) => {
  const greeting = useSyncExternalStore(
    subscribe,
    getClientGreeting,
    getServerGreeting
  );
  const { data: session } = authClient.useSession();
  const firstName = session?.user?.name?.split(" ")[0];

  return (
    <div className="rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-8 text-white shadow-lg shadow-red-200 sm:px-8">
      <div className="flex items-start gap-4">
        <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 sm:flex">
          <HeartPulse className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {greeting}
            {firstName ? `, ${firstName}` : ""}!
          </h1>
          <p className="mt-2 text-sm text-red-100 sm:text-base">
            Welcome to your {roleLabels[role]} overview. More features will be
            added here soon.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OverviewWelcome;
