"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Clock,
  Hospital,
  Inbox,
  LogIn,
  MapPin,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getData } from "@/lib/fetch";
import {
  formatDonationDate,
  type DonationRequest,
} from "@/lib/donation";
import DonationStatusBadge from "@/components/dashboard/DonationStatusBadge";
import DonorInfoCell from "@/components/dashboard/DonorInfoCell";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type RecentRequestsResponse = {
  requests: DonationRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const RECENT_LIMIT = 3;

const RecentDonationRequests = () => {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isSignedIn = !!session?.user;

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (sessionPending) return;

    if (!isSignedIn) return;

    let active = true;

    const loadRequests = async () => {
      setLoading(true);

      try {
        const data = await getData<RecentRequestsResponse>(
          `/requests/my?status=all&page=1&limit=${RECENT_LIMIT}`,
          { auth: true }
        );

        if (!active) return;

        setRequests(data.requests || []);
        setError("");
      } catch (err) {
        if (!active) return;

        setRequests([]);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your recent donation requests."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRequests();

    return () => {
      active = false;
    };
  }, [sessionPending, isSignedIn, reloadKey]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  if (sessionPending) {
    return (
      <div className="h-80 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm" />
    );
  }

  if (!isSignedIn) {
    return (
      <Card className="rounded-2xl border-red-100 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <LogIn className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Sign in required
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Please sign in to view your recent donation requests.
            </p>
          </div>
          <Button
            nativeButton={false}
            render={<Link href="/sign-in" />}
            className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
          >
            Go to Sign In
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-red-100 shadow-sm">
      <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg text-gray-900">
            Recent Donation Requests
          </CardTitle>
          <CardDescription>
            Your {RECENT_LIMIT} most recent donation requests.
          </CardDescription>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/dashboard/donor/my-donation-requests" />}
          variant="outline"
          size="sm"
          className="w-fit border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
        >
          View All
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Loading state */}
        {loading && (
          <div className="space-y-3 py-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-lg bg-gray-100"
              />
            ))}
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Could not load requests
              </h2>
              <p className="mt-1 text-sm text-gray-600">{error}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleRefresh}
              className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && requests.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Inbox className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                No donation requests yet
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Create your first donation request to get started.
              </p>
            </div>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/donor/create-donation-request" />}
              className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
            >
              Create Donation Request
            </Button>
          </div>
        )}

        {/* Recent requests table */}
        {!loading && !error && requests.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/70 hover:bg-gray-50/70">
                  <TableHead className="px-4">Recipient</TableHead>
                  <TableHead>Blood Group</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Hospital</TableHead>
                  <TableHead>Date &amp; Time</TableHead>
                  <TableHead>Donor Info</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {requests.map((request) => (
                  <TableRow key={request._id} className="hover:bg-red-50/30">
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                          <UserRound className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-44 truncate font-medium text-gray-900">
                            {request.recipientName || "Unnamed recipient"}
                          </p>
                          {request.mobileNumber ? (
                            <p className="text-xs text-gray-500">
                              {request.mobileNumber}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge className="bg-red-600 text-sm font-bold text-white hover:bg-red-600">
                        {request.bloodGroup}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-start gap-2 text-gray-700">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <span>
                          {request.recipientDistrict},{" "}
                          {request.recipientUpazila}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-start gap-2 text-gray-700">
                        <Hospital className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <span
                          className="block max-w-56 truncate"
                          title={request.hospitalName}
                        >
                          {request.hospitalName || "Not set"}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-start gap-2">
                        <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {formatDonationDate(request.donationDate)}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            {request.donationTime || "Not set"}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <DonorInfoCell donorInfo={request.donorInfo} />
                    </TableCell>

                    <TableCell>
                      <DonationStatusBadge status={request.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentDonationRequests;
