"use client";

import { Mail, ShieldCheck, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Role = "admin" | "donor" | "volunteer";

const ProfileCard = ({ role }: { role: Role }) => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  if (isPending) {
    return (
      <div className="h-64 max-w-2xl animate-pulse rounded-2xl bg-white shadow-sm" />
    );
  }

  if (!user) {
    return (
      <p className="text-sm text-gray-600">
        You are not signed in. Please sign in to view your profile.
      </p>
    );
  }

  return (
    <Card className="max-w-2xl rounded-2xl border-red-100 shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl text-gray-900">My Profile</CardTitle>
        <CardDescription>
          Your account information from BloodBridge.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          {user.image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={user.image}
              alt={user.name || "User avatar"}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-xl font-semibold text-white">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-gray-900">
              {user.name}
            </p>
            <Badge className="mt-1 bg-red-50 text-red-700 capitalize hover:bg-red-50">
              {role}
            </Badge>
          </div>
        </div>

        <div className="space-y-3 border-t border-gray-100 pt-5">
          <div className="flex items-center gap-3 text-sm">
            <UserRound className="h-4 w-4 text-red-600" />
            <span className="text-gray-500">Name</span>
            <span className="ml-auto font-medium text-gray-900">
              {user.name}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Mail className="h-4 w-4 text-red-600" />
            <span className="text-gray-500">Email</span>
            <span className="ml-auto truncate font-medium text-gray-900">
              {user.email}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <ShieldCheck className="h-4 w-4 text-red-600" />
            <span className="text-gray-500">Role</span>
            <span className="ml-auto font-medium capitalize text-gray-900">
              {role}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileCard;
