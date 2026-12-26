"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Droplets,
  Mail,
  MapPin,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { getData } from "@/lib/fetch";
import type { DonorDetails } from "@/lib/donor";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type DonorDetailsDialogProps = {
  donorId: string | null;
  onOpenChange: (open: boolean) => void;
};

type DonorDetailsResponse = {
  donor: DonorDetails;
};

type DetailItemProps = {
  icon: typeof UserRound;
  label: string;
  value?: string;
};

const DetailItem = ({ icon: Icon, label, value }: DetailItemProps) => (
  <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-3">
    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
      <Icon className="h-4 w-4" />
    </span>
    <div className="min-w-0">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-0.5 break-words font-medium text-gray-900">
        {value || "Not set"}
      </p>
    </div>
  </div>
);

type DonorDetailsLoadState = {
  donorId: string;
  donor?: DonorDetails;
  error?: string;
};

const DonorDetailsDialog = ({
  donorId,
  onOpenChange,
}: DonorDetailsDialogProps) => {
  const [result, setResult] = useState<DonorDetailsLoadState | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!donorId) return;

    let active = true;

    const loadDonor = async () => {
      try {
        const data = await getData<DonorDetailsResponse>(
          `/donors/${encodeURIComponent(donorId)}/details`
        );
        if (!active) return;

        setResult({ donorId, donor: data.donor });
      } catch (err) {
        if (!active) return;

        setResult({
          donorId,
          error:
            err instanceof Error
              ? err.message
              : "Failed to load donor details. Please try again.",
        });
      }
    };

    loadDonor();

    return () => {
      active = false;
    };
  }, [donorId, reloadKey]);

  const currentResult =
    donorId && result?.donorId === donorId ? result : null;
  const loading = Boolean(donorId) && !currentResult;
  const error = currentResult?.error || "";
  const donor = currentResult?.donor || null;

  const handleRetry = () => {
    if (!donorId) return;
    setResult(null);
    setReloadKey((count) => count + 1);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setResult(null);
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={donorId !== null} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Donor Details</DialogTitle>
          <DialogDescription>
            View this donor&apos;s profile and contact email.
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="space-y-4" aria-label="Loading donor details">
            <div className="flex flex-col items-center gap-4 rounded-xl border border-red-100 bg-red-50/50 p-5 sm:flex-row">
              <div className="h-20 w-20 shrink-0 animate-pulse rounded-full bg-red-100" />
              <div className="w-full space-y-2">
                <div className="mx-auto h-3 w-24 animate-pulse rounded bg-red-100 sm:mx-0" />
                <div className="mx-auto h-6 w-40 animate-pulse rounded bg-red-100 sm:mx-0" />
                <div className="mx-auto h-4 w-32 animate-pulse rounded bg-red-100 sm:mx-0" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-xl border border-gray-100 bg-gray-50"
                />
              ))}
            </div>
            <div className="h-20 animate-pulse rounded-xl border border-red-100 bg-red-50/50" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-100 bg-red-50/50 p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-semibold text-gray-900">
              Could not load donor details
            </h2>
            <p className="mt-2 text-sm text-gray-600">{error}</p>
            <Button
              type="button"
              onClick={handleRetry}
              className="mt-5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          </div>
        )}

        {!loading && !error && donor && (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-4 rounded-xl border border-red-100 bg-red-50/50 p-5 text-center sm:flex-row sm:text-left">
              <Avatar className="size-20 border-4 border-white shadow-sm">
                {donor.image ? (
                  <AvatarImage
                    src={donor.image}
                    alt={donor.name || "Donor avatar"}
                  />
                ) : null}
                <AvatarFallback className="bg-red-600 text-2xl font-semibold text-white">
                  {(donor.name || "D").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-red-700">
                  Donor Profile
                </p>
                <h2 className="mt-1 break-words text-xl font-bold text-gray-900">
                  {donor.name || "Unnamed donor"}
                </h2>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <Badge className="bg-red-600 text-sm font-bold text-white hover:bg-red-600">
                    {donor.bloodGroup || "N/A"}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-red-600" />
                    {[donor.district, donor.upazila]
                      .filter(Boolean)
                      .join(", ") || "Location not set"}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DetailItem
                icon={UserRound}
                label="Full Name"
                value={donor.name}
              />
              <DetailItem
                icon={Droplets}
                label="Blood Group"
                value={donor.bloodGroup}
              />
              <DetailItem
                icon={MapPin}
                label="District"
                value={donor.district}
              />
              <DetailItem
                icon={MapPin}
                label="Upazila"
                value={donor.upazila}
              />
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/50 p-4">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-red-600 shadow-sm">
                <Mail className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-red-700">
                  Email Address
                </p>
                {donor.email ? (
                  <a
                    href={`mailto:${donor.email}`}
                    className="mt-1 block break-all text-base font-semibold text-gray-900 hover:text-red-700 hover:underline"
                  >
                    {donor.email}
                  </a>
                ) : (
                  <p className="mt-1 font-medium text-gray-900">
                    Not available
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DonorDetailsDialog;
