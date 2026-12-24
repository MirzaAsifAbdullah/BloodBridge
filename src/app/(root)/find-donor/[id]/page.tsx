"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Droplets,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { getData } from "@/lib/fetch";
import { getDonorDivision, type Donor } from "@/lib/donor";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type DonorResponse = {
  donor: Donor;
};

const DonorDetailsContent = () => {
  const params = useParams();
  const id = String(params.id ?? "");

  const [donor, setDonor] = useState<Donor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadDonor = async () => {
      try {
        const data = await getData<DonorResponse>(
          `/donors/${encodeURIComponent(id)}`
        );
        if (!active) return;

        setDonor(data.donor);
        setError("");
      } catch (err) {
        if (!active) return;

        setDonor(null);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load this donor."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDonor();

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((count) => count + 1);
  };

  const division = donor ? getDonorDivision(donor) : "";

  return (
    <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/find-donor"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-red-700 transition-colors hover:text-red-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Find Donor
      </Link>

      {/* Loading state */}
      {loading && (
        <div className="h-96 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm" />
      )}

      {/* Error / not found state */}
      {!loading && error && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Could not load donor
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

      {/* Donor details */}
      {!loading && !error && donor && (
        <Card className="overflow-hidden rounded-2xl border-red-100 shadow-sm">
          <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-7 text-white sm:px-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <Avatar className="size-14 border-2 border-white/40">
                  {donor.image ? (
                    <AvatarImage
                      src={donor.image}
                      alt={donor.name || "Donor avatar"}
                    />
                  ) : null}
                  <AvatarFallback className="bg-white text-lg font-semibold text-red-700">
                    {(donor.name || "D").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-red-100">
                    Donor Profile
                  </p>
                  <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                    {donor.name || "Unnamed donor"}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-red-100">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {[division, donor.district, donor.upazila]
                      .filter(Boolean)
                      .join(", ") || "Location not set"}
                  </p>
                </div>
              </div>
              <Badge className="bg-white text-sm font-bold text-red-700 hover:bg-white">
                {donor.bloodGroup || "N/A"}
              </Badge>
            </div>
          </div>

          <CardContent className="space-y-8 p-6 sm:p-8">
            <div>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-red-700">
                Donor Details
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3 text-sm">
                  <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Donor Name</p>
                    <p className="font-medium text-gray-900">
                      {donor.name || "Not set"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Blood Group</p>
                    <p className="font-medium text-gray-900">
                      {donor.bloodGroup || "Not set"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Division</p>
                    <p className="font-medium text-gray-900">
                      {division || "Not set"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">District</p>
                    <p className="font-medium text-gray-900">
                      {donor.district || "Not set"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Upazila</p>
                    <p className="font-medium text-gray-900">
                      {donor.upazila || "Not set"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {(donor.phone || donor.email) && (
              <div className="border-t border-gray-100 pt-6">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-red-700">
                  Contact Information
                </h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {donor.phone ? (
                    <div className="flex items-start gap-3 text-sm">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">
                          {donor.phone}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {donor.email ? (
                    <div className="flex items-start gap-3 text-sm">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="break-all font-medium text-gray-900">
                          {donor.email}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </section>
  );
};

const DonorDetailsPage = () => {
  return (
    <Suspense
      fallback={
        <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm" />
        </section>
      }
    >
      <DonorDetailsContent />
    </Suspense>
  );
};

export default DonorDetailsPage;
