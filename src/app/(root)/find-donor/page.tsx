"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  Droplets,
  Eye,
  Hospital,
  Inbox,
  MapPin,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";
import { getData } from "@/lib/fetch";
import { formatDonationDate, type DonationRequest } from "@/lib/donation";
import { DIVISIONS, getDivisionForDistrict } from "@/lib/donor";
import { BLOOD_GROUPS } from "@/components/dashboard/DonationRequestFields";
import DonationStatusBadge from "@/components/dashboard/DonationStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

type RequestsResponse = {
  requests: DonationRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const ALL_OPTION = "all";
const PAGE_LIMIT = 50;

// Fetch every page of pending requests so the public page can show and filter all of them.
const fetchAllPendingRequests = async () => {
  const firstPage = await getData<RequestsResponse>(
    `/requests?page=1&limit=${PAGE_LIMIT}`
  );

  const totalPages = firstPage.totalPages || 0;
  if (totalPages <= 1) return firstPage.requests || [];

  const remainingPages = Array.from(
    { length: totalPages - 1 },
    (_, index) => index + 2
  );

  const otherPages = await Promise.all(
    remainingPages.map((page) =>
      getData<RequestsResponse>(
        `/requests?page=${page}&limit=${PAGE_LIMIT}`
      )
    )
  );

  return [
    ...(firstPage.requests || []),
    ...otherPages.flatMap((result) => result.requests || []),
  ];
};

const FindDonorPage = () => {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [bloodGroupFilter, setBloodGroupFilter] = useState(ALL_OPTION);
  const [divisionFilter, setDivisionFilter] = useState(ALL_OPTION);

  useEffect(() => {
    let active = true;

    const loadRequests = async () => {
      try {
        const data = await fetchAllPendingRequests();
        if (!active) return;

        setRequests(data);
        setError("");
      } catch (err) {
        if (!active) return;

        setRequests([]);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load donation requests. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRequests();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesBloodGroup =
        bloodGroupFilter === ALL_OPTION ||
        request.bloodGroup === bloodGroupFilter;
      const matchesDivision =
        divisionFilter === ALL_OPTION ||
        getDivisionForDistrict(request.recipientDistrict) === divisionFilter;

      return matchesBloodGroup && matchesDivision;
    });
  }, [requests, bloodGroupFilter, divisionFilter]);

  const hasActiveFilters =
    bloodGroupFilter !== ALL_OPTION || divisionFilter !== ALL_OPTION;

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((count) => count + 1);
  };

  const handleResetFilters = () => {
    setBloodGroupFilter(ALL_OPTION);
    setDivisionFilter(ALL_OPTION);
  };

  return (
    <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      {/* Page heading */}
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-8 text-white shadow-lg shadow-red-200 sm:px-8">
        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 sm:flex">
            <Droplets className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Find Donor
            </h1>
            <p className="mt-2 text-sm text-red-100 sm:text-base">
              Browse pending blood donation requests and filter by blood group
              or division.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-8 rounded-2xl border-red-100 shadow-sm">
        <CardHeader className="border-b border-gray-100">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg text-gray-900">
                Filter Donation Requests
              </CardTitle>
              <CardDescription>
                Combine blood group and division filters to find matching
                requests.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className="w-fit border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
            >
              <X className="h-4 w-4" />
              Reset Filters
            </Button>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="request-blood-group">Blood Group</Label>
              <NativeSelect
                id="request-blood-group"
                value={bloodGroupFilter}
                onChange={(e) => setBloodGroupFilter(e.target.value)}
                className="w-full [&_select]:h-10 [&_select]:rounded-lg [&_select]:border-gray-200 [&_select]:bg-white [&_select]:px-3 [&_select]:text-sm [&_select]:text-gray-900"
              >
                <NativeSelectOption value={ALL_OPTION}>
                  All Blood Groups
                </NativeSelectOption>
                {BLOOD_GROUPS.map((group) => (
                  <NativeSelectOption key={group} value={group}>
                    {group}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="request-division">Division</Label>
              <NativeSelect
                id="request-division"
                value={divisionFilter}
                onChange={(e) => setDivisionFilter(e.target.value)}
                className="w-full [&_select]:h-10 [&_select]:rounded-lg [&_select]:border-gray-200 [&_select]:bg-white [&_select]:px-3 [&_select]:text-sm [&_select]:text-gray-900"
              >
                <NativeSelectOption value={ALL_OPTION}>
                  All Divisions
                </NativeSelectOption>
                {DIVISIONS.map((division) => (
                  <NativeSelectOption key={division} value={division}>
                    {division}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading state */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Could not load donation requests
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

      {/* Empty state */}
      {!loading && !error && filteredRequests.length === 0 && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Inbox className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            {hasActiveFilters
              ? "No matching donation requests found"
              : "No donation requests available"}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {hasActiveFilters
              ? "Try changing the blood group or division filter to find more requests."
              : "There are no blood donation requests to show right now. Please check back later."}
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              onClick={handleResetFilters}
              className="mt-5 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
            >
              <X className="h-4 w-4" />
              Reset Filters
            </Button>
          )}
        </div>
      )}

      {/* Donation requests grid */}
      {!loading && !error && filteredRequests.length > 0 && (
        <div className="space-y-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Donation Requests
            </h2>
            <p className="text-sm text-gray-500">
              Showing {filteredRequests.length} of {requests.length} requests
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRequests.map((request) => {
              const division =
                getDivisionForDistrict(request.recipientDistrict) || "Not set";

              return (
                <Card
                  key={request._id}
                  className="flex h-full flex-col rounded-2xl border-red-100 shadow-sm transition-shadow hover:shadow-md"
                >
                  <CardHeader className="border-b border-gray-100">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                          <UserRound className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <CardTitle className="truncate text-lg text-gray-900">
                            {request.recipientName || "Unnamed recipient"}
                          </CardTitle>
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-red-600" />
                            <span className="truncate">
                              {division}, {request.recipientDistrict}
                            </span>
                          </p>
                        </div>
                      </div>
                      <Badge className="shrink-0 bg-red-600 text-sm font-bold text-white hover:bg-red-600">
                        {request.bloodGroup || "N/A"}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-3 pt-5 text-sm">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-500">Division</p>
                        <p className="font-medium text-gray-900">{division}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <div>
                          <p className="text-xs text-gray-500">District</p>
                          <p className="font-medium text-gray-900">
                            {request.recipientDistrict || "Not set"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <div>
                          <p className="text-xs text-gray-500">Upazila</p>
                          <p className="font-medium text-gray-900">
                            {request.recipientUpazila || "Not set"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Hospital className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">Hospital</p>
                        <p className="break-words font-medium text-gray-900">
                          {request.hospitalName || "Not set"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 border-t border-gray-100 pt-3">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-500">
                          Donation Date &amp; Time
                        </p>
                        <p className="flex flex-wrap items-center gap-1.5 font-medium text-gray-900">
                          {formatDonationDate(request.donationDate)}
                          <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            {request.donationTime || "Not set"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                      <span className="text-xs text-gray-500">Status</span>
                      <DonationStatusBadge status={request.status} />
                    </div>
                  </CardContent>

                  <CardFooter className="border-t border-gray-100 pt-4">
                    <Button
                      nativeButton={false}
                      variant="outline"
                      render={
                        <Link href={`/donation-requests/${request._id}`} />
                      }
                      className="w-full border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default FindDonorPage;
