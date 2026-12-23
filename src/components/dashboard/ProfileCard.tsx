"use client";

import { useState } from "react";
import { Droplets, Mail, MapPin, Pencil, ShieldCheck, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";

type Role = "admin" | "donor" | "volunteer";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500";

const ProfileCard = ({ role }: { role: Role }) => {
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const fillFormFromUser = () => {
    setName(user?.name || "");
    setImage(user?.image || "");
    setBloodGroup((user as { bloodGroup?: string } | undefined)?.bloodGroup || "");
    setDistrict((user as { district?: string } | undefined)?.district || "");
    setUpazila((user as { upazila?: string } | undefined)?.upazila || "");
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      fillFormFromUser();
    }
    setOpen(nextOpen);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.add({
        title: "Name is required",
        description: "Please enter your name before saving.",
        type: "error",
      });
      return;
    }

    setSaving(true);

    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: image.trim(),
        bloodGroup,
        district: district.trim(),
        upazila: upazila.trim(),
      });

      if (error) {
        throw new Error(error.message || "Failed to update profile");
      }

      await refetch();
      setOpen(false);
      toast.add({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Update failed",
        description:
          err instanceof Error ? err.message : "Something went wrong",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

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

  const userFields = user as {
    bloodGroup?: string;
    district?: string;
    upazila?: string;
  };

  const profileRows = [
    {
      icon: UserRound,
      label: "Name",
      value: user.name || "Not set",
    },
    {
      icon: Mail,
      label: "Email",
      value: user.email || "Not set",
    },
    {
      icon: Droplets,
      label: "Blood Group",
      value: userFields.bloodGroup || "Not set",
    },
    {
      icon: MapPin,
      label: "District",
      value: userFields.district || "Not set",
    },
    {
      icon: MapPin,
      label: "Upazila",
      value: userFields.upazila || "Not set",
    },
  ];

  return (
    <>
      <Card className="max-w-2xl rounded-2xl border-red-100 shadow-sm">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-xl text-gray-900">My Profile</CardTitle>
            <CardDescription>
              Your account information from BloodBridge.
            </CardDescription>
          </div>
          <Button
            type="button"
            onClick={() => handleOpenChange(true)}
            className="h-9 bg-gradient-to-r from-red-600 to-red-500 px-4 text-sm font-semibold text-white shadow-sm shadow-red-200 hover:from-red-700 hover:to-red-600"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>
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
            {profileRows.map((row) => {
              const Icon = row.icon;
              return (
                <div key={row.label} className="flex items-center gap-3 text-sm">
                  <Icon className="h-4 w-4 shrink-0 text-red-600" />
                  <span className="text-gray-500">{row.label}</span>
                  <span className="ml-auto truncate font-medium text-gray-900">
                    {row.value}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center gap-3 text-sm">
              <ShieldCheck className="h-4 w-4 shrink-0 text-red-600" />
              <span className="text-gray-500">Role</span>
              <span className="ml-auto font-medium capitalize text-gray-900">
                {role}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your personal information below.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your name"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email || ""}
                disabled
                readOnly
                className={inputClass}
              />
              <p className="mt-1 text-xs text-gray-500">
                Email cannot be changed.
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-avatar"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Avatar URL
              </label>
              <input
                id="profile-avatar"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Enter your image URL"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="profile-blood-group"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Blood Group
              </label>
              <select
                id="profile-blood-group"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className={inputClass}
              >
                <option value="">Select blood group</option>
                {bloodGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-district"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  District
                </label>
                <input
                  id="profile-district"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Enter your district"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="profile-upazila"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Upazila
                </label>
                <input
                  id="profile-upazila"
                  type="text"
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  placeholder="Enter your upazila"
                  className={inputClass}
                />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
              >
                {saving ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProfileCard;
