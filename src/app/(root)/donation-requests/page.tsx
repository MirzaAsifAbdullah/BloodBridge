"use client";

import { useEffect, useState } from "react";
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
import { DIVISIONS } from "@/lib/donor";
import { BLOOD_GROUPS } from "@/components/dashboard/DonationRequestFields";
import TablePagination from "@/components/dashboard/TablePagination";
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

const PAGE_SIZE = 9;
const ALL_OPTION = "all";
const selectClass =
  "w-full [&_select]:h-10 [&_select]:rounded-lg [&_select]:border-gray-200 [&_select]:bg-white [&_select]:px-3 [&_select]:text-sm [&_select]:text-gray-900";

const DonationRequestsPage = () => {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [bloodGroupFilter, setBloodGroupFilter] = useState(ALL_OPTION);
  const [divisionFilter, setDivisionFilter] = useState(ALL_OPTION);

  const hasActiveFilters =
    bloodGroupFilter !== ALL_OPTION || divisionFilter !== ALL_OPTION;

  useEffect(() => {
    let active = true;

    const loadRequests = async () => {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });

        if (bloodGroupFilter !== ALL_OPTION) {
          params.set("bloodGroup", bloodGroupFilter);
        }

        if (divisionFilter !== ALL_OPTION) {
          params.set("division", divisionFilter);
        }

        const data = await getData<RequestsResponse>(
          `/requests?${params.toString()}`
        );
        if (!active) return;

        if (data.totalPages > 0 && page > data.totalPages) {
          setPage(data.totalPages);
          return;
        }

        setRequests(data.requests || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 0);
        setError("");
      } catch (err) {
        if (!active) return;

        setRequests([]);
        setTotal(0);
        setTotalPages(0);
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
  }, [page, reloadKey, bloodGroupFilter, divisionFilter]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((count) => count + 1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page || loading) return;
    setLoading(true);
    setError("");
    setPage(nextPage);
  };

  const handleBloodGroupChange = (value: string) => {
    setLoading(true);
    setError("");
    setPage(1);
    setBloodGroupFilter(value);
  };

  const handleDivisionChange = (value: string) => {
    setLoading(true);
    setError("");
    setPage(1);
    setDivisionFilter(value);
  };

  const handleResetFilters = () => {
    if (!hasActiveFilters) return;
    setLoading(true);
    setError("");
    setPage(1);
    setBloodGroupFilter(ALL_OPTION);
    setDivisionFilter(ALL_OPTION);
  };

  return (
    <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-8 text-white shadow-lg shadow-red-200 sm:px-8">
        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 sm:flex">
            <Droplets className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Donation Requests
            </h1>
            <p className="mt-2 text-sm text-red-100 sm:text-base">
              Browse pending blood donation requests and help someone in need.
            </p>
          </div>
        </div>
      </div>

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
                onChange={(e) => handleBloodGroupChange(e.target.value)}
                className={selectClass}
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
                onChange={(e) => handleDivisionChange(e.target.value)}
                className={selectClass}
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

      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Could not load requests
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

      {!loading && !error && requests.length === 0 && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Inbox className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            {hasActiveFilters
              ? "No matching donation requests found"
              : "No pending donation requests"}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {hasActiveFilters
              ? "Try changing the blood group or division filter to find more requests."
              : "There are no pending blood donation requests available right now. Please check back later."}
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

      {!loading && !error && requests.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Pending Requests
            </h2>
            <p className="text-sm text-gray-500">
              Showing {requests.length} matching request
              {requests.length === 1 ? "" : "s"} on this page
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((request) => (
              <Card
                key={request._id}
                className="flex h-full flex-col rounded-2xl border-red-100 shadow-sm transition-shadow hover:shadow-md"
              >
                <CardHeader className="border-b border-gray-100">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="truncate text-lg text-gray-900">
                        {request.recipientName}
                      </CardTitle>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-red-600" />
                        {request.recipientDistrict}, {request.recipientUpazila}
                      </p>
                    </div>
                    <Badge className="shrink-0 bg-red-600 text-sm font-bold text-white hover:bg-red-600">
                      {request.bloodGroup}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-3 pt-5 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Hospital className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div>
                      <p className="text-xs text-gray-500">Hospital</p>
                      <p className="font-medium text-gray-900">
                        {request.hospitalName}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-start gap-2.5">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-500">Date</p>
                        <p className="font-medium text-gray-900">
                          {formatDonationDate(request.donationDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-500">Time</p>
                        <p className="font-medium text-gray-900">
                          {request.donationTime}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 border-t border-gray-100 pt-3">
                    <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div>
                      <p className="text-xs text-gray-500">Requested by</p>
                      <p className="font-medium text-gray-900">
                        {request.requesterName}
                      </p>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="border-t border-gray-100 pt-4">
                  <Button
                    nativeButton={false}
                    variant="outline"
                    render={<Link href={`/donation-requests/${request._id}`} />}
                    className="w-full border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                  >
                    <Eye className="h-4 w-4" />
                    View Details
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          <TablePagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={PAGE_SIZE}
            loading={loading}
            itemLabel="pending requests"
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </section>
  );
};

export default DonationRequestsPage;
