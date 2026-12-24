"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CircleCheck,
  ClipboardList,
  Clock,
  Eye,
  HandCoins,
  Hospital,
  Inbox,
  MapPin,
  RefreshCw,
  UserRound,
  UserRoundCheck,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getData } from "@/lib/fetch";
import { formatDonationDate, type DonationRequest } from "@/lib/donation";
import DonationRequestDetailsDialog from "@/components/dashboard/DonationRequestDetailsDialog";
import DonationStatusBadge from "@/components/dashboard/DonationStatusBadge";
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

type AdminDashboardStats = {
  totalDonationsReceived: number;
  totalUsers: number;
  totalVolunteers: number;
  totalRequests: number;
  pendingRequests: number;
  completedDonations: number;
};

type RecentRequestsResponse = {
  requests: DonationRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const RECENT_REQUESTS_LIMIT = 3;

const formatTaka = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatCount = (value: number) =>
  Number(value || 0).toLocaleString("en-US");

const AdminDashboardOverview = () => {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isSignedIn = !!session?.user;

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [viewRequest, setViewRequest] = useState<DonationRequest | null>(null);

  useEffect(() => {
    if (sessionPending || !isSignedIn) return;

    let active = true;

    const loadDashboard = async () => {
      setLoading(true);

      try {
        const [statsData, requestsData] = await Promise.all([
          getData<AdminDashboardStats>("/admin/dashboard/stats", {
            auth: true,
          }),
          getData<RecentRequestsResponse>(
            `/requests/all?status=all&page=1&limit=${RECENT_REQUESTS_LIMIT}`,
            { auth: true }
          ),
        ]);

        if (!active) return;

        setStats(statsData);
        setRequests(requestsData.requests || []);
        setError("");
      } catch (err) {
        if (!active) return;

        setStats(null);
        setRequests([]);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load the dashboard overview."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [sessionPending, isSignedIn, reloadKey]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const summaryCards = stats
    ? [
        {
          title: "Total Donations Received",
          value: formatTaka(stats.totalDonationsReceived),
          description: "Successfully verified donations",
          icon: HandCoins,
          iconClass: "bg-green-50 text-green-600",
        },
        {
          title: "Total Users",
          value: formatCount(stats.totalUsers),
          description: "Registered BloodBridge users",
          icon: Users,
          iconClass: "bg-blue-50 text-blue-600",
        },
        {
          title: "Total Volunteers",
          value: formatCount(stats.totalVolunteers),
          description: "Registered volunteer accounts",
          icon: UserRoundCheck,
          iconClass: "bg-red-50 text-red-600",
        },
        {
          title: "Total Donation Requests",
          value: formatCount(stats.totalRequests),
          description: "All blood donation requests in the system",
          icon: ClipboardList,
          iconClass: "bg-blue-50 text-blue-600",
        },
        {
          title: "Pending Requests",
          value: formatCount(stats.pendingRequests),
          description: "Requests waiting for a donor",
          icon: Clock,
          iconClass: "bg-amber-50 text-amber-600",
        },
        {
          title: "Completed Donations",
          value: formatCount(stats.completedDonations),
          description: "Successfully completed requests",
          icon: CircleCheck,
          iconClass: "bg-green-50 text-green-600",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Track donations, users, and the latest blood donation requests.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={loading}
          className="w-fit border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {loading && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm"
              />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm" />
        </div>
      )}

      {!loading && error && (
        <Card className="rounded-2xl border-red-100 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Could not load dashboard overview
              </h2>
              <p className="mt-1 text-sm text-gray-600">{error}</p>
            </div>
            <Button
              type="button"
              onClick={handleRefresh}
              className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !error && stats && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {summaryCards.map((card) => {
              const Icon = card.icon;

              return (
                <Card
                  key={card.title}
                  className="rounded-2xl border-red-100 shadow-sm"
                >
                  <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      {card.title}
                    </CardTitle>
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${card.iconClass}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold tracking-tight text-gray-900">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {card.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="rounded-2xl border-red-100 shadow-sm">
            <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-lg text-gray-900">
                  Recent Donation Requests
                </CardTitle>
                <CardDescription>
                  The {RECENT_REQUESTS_LIMIT} most recent blood donation
                  requests.
                </CardDescription>
              </div>
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/all-blood-donation-request" />}
                variant="outline"
                size="sm"
                className="w-fit border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
              >
                View All Requests
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardHeader>

            <CardContent className="pt-0">
              {requests.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <Inbox className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-gray-900">
                      No donation requests yet
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                      New blood donation requests will appear here.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50/70 hover:bg-gray-50/70">
                        <TableHead className="px-4">Recipient Name</TableHead>
                        <TableHead>Blood Group</TableHead>
                        <TableHead>District</TableHead>
                        <TableHead>Upazila</TableHead>
                        <TableHead>Hospital Name</TableHead>
                        <TableHead>Donation Date</TableHead>
                        <TableHead>Donation Status</TableHead>
                        <TableHead className="px-4 text-right">
                          Action
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {requests.map((request) => (
                        <TableRow
                          key={request._id}
                          className="hover:bg-red-50/30"
                        >
                          <TableCell className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                                <UserRound className="h-4 w-4" />
                              </span>
                              <p className="max-w-44 truncate font-medium text-gray-900">
                                {request.recipientName || "Unnamed recipient"}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-red-600 text-sm font-bold text-white hover:bg-red-600">
                              {request.bloodGroup || "N/A"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-start gap-2 text-gray-700">
                              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                              <span>{request.recipientDistrict || "Not set"}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-start gap-2 text-gray-700">
                              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                              <span>{request.recipientUpazila || "Not set"}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-start gap-2 text-gray-700">
                              <Hospital className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                              <span
                                className="block max-w-52 truncate"
                                title={request.hospitalName}
                              >
                                {request.hospitalName || "Not set"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-start gap-2">
                              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                              <span className="font-medium text-gray-900">
                                {formatDonationDate(request.donationDate)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <DonationStatusBadge status={request.status} />
                          </TableCell>
                          <TableCell className="px-4 text-right">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setViewRequest(request)}
                              className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                            >
                              <Eye className="h-4 w-4" />
                              View Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <DonationRequestDetailsDialog
        request={viewRequest}
        onOpenChange={(open) => {
          if (!open) setViewRequest(null);
        }}
      />
    </div>
  );
};

export default AdminDashboardOverview;
