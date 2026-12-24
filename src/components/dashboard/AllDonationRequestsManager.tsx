"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CircleCheck,
  Clock,
  Eye,
  Hospital,
  Inbox,
  LogIn,
  MapPin,
  MoreHorizontal,
  RefreshCw,
  ShieldCheck,
  Timer,
  UserRound,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getData } from "@/lib/fetch";
import { patchData } from "@/lib/action";
import { toast } from "@/components/ui/toast";
import {
  DONATION_REQUEST_STATUS_OPTIONS,
  formatDonationDate,
  getDonationStatusLabel,
  normalizeDonationStatus,
  type DonationRequest,
  type DonationRequestStatus,
} from "@/lib/donation";
import DonationRequestDetailsDialog from "@/components/dashboard/DonationRequestDetailsDialog";
import DonationStatusBadge from "@/components/dashboard/DonationStatusBadge";
import DonorInfoCell from "@/components/dashboard/DonorInfoCell";
import TablePagination from "@/components/dashboard/TablePagination";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type AllRequestsResponse = {
  requests: DonationRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type StatusFilter = "all" | DonationRequestStatus;

type AllDonationRequestsManagerProps = {
  role: "admin" | "volunteer";
};

const PAGE_SIZE = 10;

const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...DONATION_REQUEST_STATUS_OPTIONS,
];

const statusIcons: Record<DonationRequestStatus, typeof Clock> = {
  pending: Clock,
  "in-progress": Timer,
  done: CircleCheck,
  canceled: XCircle,
};

const roleLabels: Record<AllDonationRequestsManagerProps["role"], string> = {
  admin: "Admin",
  volunteer: "Volunteer",
};

// Shared table for admin and volunteer "All Blood Donation Requests" pages.
// Only View Details and Update Status are exposed; admin-only actions can be
// added later behind role-specific props if needed.
const AllDonationRequestsManager = ({
  role,
}: AllDonationRequestsManagerProps) => {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const currentUser = session?.user;
  const currentRole =
    (currentUser as { role?: string } | undefined)?.role || "donor";
  const hasAccess = !!currentUser && currentRole === role;

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);
  const [viewRequest, setViewRequest] = useState<DonationRequest | null>(null);

  useEffect(() => {
    if (sessionPending) return;
    if (!hasAccess) return;

    let active = true;

    const loadRequests = async () => {
      setLoading(true);

      try {
        const data = await getData<AllRequestsResponse>(
          `/requests/all?status=${statusFilter}&page=${page}&limit=${PAGE_SIZE}`,
          { auth: true }
        );

        if (!active) return;

        // If the current page became empty after an action, go back to the last page.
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
            : "Failed to load donation requests."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRequests();

    return () => {
      active = false;
    };
  }, [sessionPending, hasAccess, statusFilter, page, reloadKey]);

  const refreshRequests = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const handleStatusFilterChange = (nextStatus: StatusFilter) => {
    if (nextStatus === statusFilter) return;
    setLoading(true);
    setError("");
    setPage(1);
    setStatusFilter(nextStatus);
  };

  const handleStatusUpdate = async (
    request: DonationRequest,
    status: DonationRequestStatus
  ) => {
    if (actionLoading || request.status === status) return;

    setActionLoading(true);

    try {
      await patchData(
        `/requests/${encodeURIComponent(request._id)}/status/manage`,
        { status }
      );

      toast.add({
        title: "Status updated",
        description: `${request.recipientName}'s request is now ${getDonationStatusLabel(status)}.`,
        type: "success",
      });

      refreshRequests();
    } catch (err) {
      toast.add({
        title: "Update failed",
        description:
          err instanceof Error ? err.message : "Something went wrong",
        type: "error",
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (sessionPending) {
    return (
      <div className="space-y-4">
        <div className="h-16 w-full max-w-md animate-pulse rounded-xl bg-white" />
        <div className="h-96 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <LogIn className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          Sign in required
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Please sign in with a {role} account to view donation requests.
        </p>
        <Button
          nativeButton={false}
          render={<Link href="/sign-in" />}
          className="mt-5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
        >
          Go to Sign In
        </Button>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          {roleLabels[role]} access required
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Only {role}s can view all blood donation requests.
        </p>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard" />}
          className="mt-5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
        >
          Back to Dashboard
        </Button>
      </div>
    );
  }

  const activeStatusLabel =
    statusFilter === "all" ? "All" : getDonationStatusLabel(statusFilter);

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            All Blood Donation Requests
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            View all donation requests and update their donation status.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={refreshRequests}
          disabled={loading}
          className="w-fit border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <Card className="rounded-2xl border-red-100 shadow-sm">
        <CardHeader className="flex flex-col gap-4 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg text-gray-900">
              Donation Request List
            </CardTitle>
            <CardDescription>
              Filter requests by their current status.
            </CardDescription>
          </div>

          <Tabs
            value={statusFilter}
            onValueChange={(value) =>
              handleStatusFilterChange(value as StatusFilter)
            }
            className="w-full sm:w-auto"
          >
            <TabsList className="grid w-full grid-cols-3 sm:flex sm:w-fit">
              {STATUS_FILTER_OPTIONS.map((option) => (
                <TabsTrigger
                  key={option.value}
                  value={option.value}
                  className="cursor-pointer px-2 text-xs data-active:bg-red-50 data-active:text-red-700 sm:px-3 sm:text-sm"
                >
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent className="pt-0">
          {/* Loading state */}
          {loading && (
            <div className="space-y-3 py-2">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-lg bg-gray-100"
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
                Could not load requests
              </h2>
              <p className="mt-2 text-sm text-gray-600">{error}</p>
              <Button
                type="button"
                onClick={refreshRequests}
                className="mt-5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </Button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && requests.length === 0 && (
            <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <Inbox className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-gray-900">
                {statusFilter === "all"
                  ? "No donation requests found"
                  : `No ${activeStatusLabel.toLowerCase()} requests found`}
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                {statusFilter === "all"
                  ? "There are no blood donation requests to show right now."
                  : `There are no ${activeStatusLabel.toLowerCase()} donation requests to show right now.`}
              </p>
            </div>
          )}

          {/* Requests table */}
          {!loading && !error && requests.length > 0 && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/70 hover:bg-gray-50/70">
                      <TableHead className="px-4">Recipient</TableHead>
                      <TableHead>Blood Group</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Hospital</TableHead>
                      <TableHead>Date &amp; Time</TableHead>
                      <TableHead>Requester</TableHead>
                      <TableHead>Donor Info</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="px-4 text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {requests.map((request) => {
                      const status = normalizeDonationStatus(request.status);

                      return (
                        <TableRow
                          key={request._id}
                          className="hover:bg-red-50/30"
                        >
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
                            <div className="min-w-0">
                              <p
                                className="max-w-40 truncate font-medium text-gray-900"
                                title={request.requesterName}
                              >
                                {request.requesterName || "Not set"}
                              </p>
                              {request.requesterEmail ? (
                                <p
                                  className="max-w-44 truncate text-xs text-gray-500"
                                  title={request.requesterEmail}
                                >
                                  {request.requesterEmail}
                                </p>
                              ) : null}
                            </div>
                          </TableCell>

                          <TableCell>
                            <DonorInfoCell donorInfo={request.donorInfo} />
                          </TableCell>

                          <TableCell>
                            <DonationStatusBadge status={status} />
                          </TableCell>

                          <TableCell className="px-4 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                aria-label={`Actions for ${request.recipientName || "donation request"}`}
                                disabled={actionLoading}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200 disabled:pointer-events-none disabled:opacity-50"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </DropdownMenuTrigger>

                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuItem
                                  disabled={actionLoading}
                                  onClick={() => setViewRequest(request)}
                                  className="cursor-pointer gap-2 px-2 py-2"
                                >
                                  <Eye className="h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuGroup>
                                  <DropdownMenuLabel>
                                    Update Status
                                  </DropdownMenuLabel>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />

                                {DONATION_REQUEST_STATUS_OPTIONS.map(
                                  (option) => {
                                    const Icon = statusIcons[option.value];
                                    const isCurrent =
                                      status === option.value;

                                    return (
                                      <DropdownMenuItem
                                        key={option.value}
                                        disabled={actionLoading || isCurrent}
                                        onClick={() =>
                                          handleStatusUpdate(
                                            request,
                                            option.value
                                          )
                                        }
                                        className="cursor-pointer gap-2 px-2 py-2"
                                      >
                                        <Icon className="h-4 w-4" />
                                        {option.label}
                                        {isCurrent ? (
                                          <span className="ml-auto text-xs text-gray-400">
                                            Current
                                          </span>
                                        ) : null}
                                      </DropdownMenuItem>
                                    );
                                  }
                                )}

                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <TablePagination
                page={page}
                totalPages={totalPages}
                total={total}
                pageSize={PAGE_SIZE}
                loading={loading}
                itemLabel="requests"
                onPageChange={setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* View details dialog */}
      <DonationRequestDetailsDialog
        request={viewRequest}
        onOpenChange={(open) => {
          if (!open) setViewRequest(null);
        }}
      />
    </div>
  );
};

export default AllDonationRequestsManager;
