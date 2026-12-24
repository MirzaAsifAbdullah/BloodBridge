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
  Loader2,
  LogIn,
  MapPin,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getData } from "@/lib/fetch";
import { deleteData, patchData } from "@/lib/action";
import { toast } from "@/components/ui/toast";
import {
  DONATION_REQUEST_STATUS_OPTIONS,
  formatDonationDate,
  type DonationRequest,
  type DonationRequestStatus,
} from "@/lib/donation";
import DonationRequestFields, {
  requiredRequestFields,
} from "@/components/dashboard/DonationRequestFields";
import DonationRequestDetailsDialog from "@/components/dashboard/DonationRequestDetailsDialog";
import DonationStatusBadge from "@/components/dashboard/DonationStatusBadge";
import DonorInfoCell from "@/components/dashboard/DonorInfoCell";
import TablePagination from "@/components/dashboard/TablePagination";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

type MyRequestsResponse = {
  requests: DonationRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const PAGE_SIZE = 10;

const emptyMessages: Record<DonationRequestStatus, string> = {
  pending: "You have no pending donation requests right now.",
  "in-progress": "You have no requests currently in progress.",
  done: "You have no completed donation requests right now.",
  canceled: "You have no canceled donation requests right now.",
};

const MyDonationRequestsPage = () => {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const currentUser = session?.user;
  const isSignedIn = !!currentUser;

  const [statusFilter, setStatusFilter] =
    useState<DonationRequestStatus>("pending");
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [actionLoading, setActionLoading] = useState(false);
  const [viewRequest, setViewRequest] = useState<DonationRequest | null>(null);
  const [editRequest, setEditRequest] = useState<DonationRequest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(
    null
  );

  useEffect(() => {
    if (sessionPending) return;
    if (!isSignedIn) return;

    let active = true;

    const loadRequests = async () => {
      setLoading(true);

      try {
        const data = await getData<MyRequestsResponse>(
          `/requests/my?status=${statusFilter}&page=${page}&limit=${PAGE_SIZE}`,
          { auth: true }
        );

        if (!active) return;

        // If the current page became invalid, go back to the last page.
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
            : "Failed to load your donation requests."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRequests();

    return () => {
      active = false;
    };
  }, [sessionPending, isSignedIn, statusFilter, page, reloadKey]);

  const refreshRequests = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const isRequestOwner = (request: DonationRequest) => {
    const ownerById =
      !!request.requesterId &&
      !!currentUser?.id &&
      request.requesterId === currentUser.id;
    const ownerByEmail =
      !!request.requesterEmail &&
      !!currentUser?.email &&
      request.requesterEmail.toLowerCase() === currentUser.email.toLowerCase();

    return ownerById || ownerByEmail;
  };

  const handleStatusFilterChange = (nextStatus: DonationRequestStatus) => {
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
    if (actionLoading) return;

    setActionLoading(true);

    try {
      await patchData(`/requests/${request._id}/status`, { status });

      toast.add({
        title: status === "done" ? "Marked as done" : "Request canceled",
        description:
          status === "done"
            ? `${request.recipientName}'s request is now marked as done.`
            : `${request.recipientName}'s request has been canceled.`,
        type: "success",
      });

      refreshRequests();
    } catch (err) {
      toast.add({
        title: "Action failed",
        description:
          err instanceof Error ? err.message : "Something went wrong",
        type: "error",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editRequest || actionLoading) return;

    const formData = new FormData(e.currentTarget);
    const values = Object.fromEntries(formData.entries());

    for (const field of requiredRequestFields) {
      if (!String(values[field.key] ?? "").trim()) {
        toast.add({
          title: "Missing information",
          description: `Please enter ${field.label}.`,
          type: "error",
        });
        return;
      }
    }

    const payload = {
      recipientName: String(values.recipientName ?? "").trim(),
      mobileNumber: String(values.mobileNumber ?? "").trim(),
      recipientDistrict: String(values.recipientDistrict ?? "").trim(),
      recipientUpazila: String(values.recipientUpazila ?? "").trim(),
      hospitalName: String(values.hospitalName ?? "").trim(),
      fullAddress: String(values.fullAddress ?? "").trim(),
      bloodGroup: String(values.bloodGroup ?? ""),
      donationDate: String(values.donationDate ?? ""),
      donationTime: String(values.donationTime ?? ""),
      requestMessage: String(values.requestMessage ?? "").trim(),
    };

    setActionLoading(true);

    try {
      await patchData(`/requests/${editRequest._id}`, payload);

      toast.add({
        title: "Request updated",
        description: "Your donation request has been updated successfully.",
        type: "success",
      });

      setEditRequest(null);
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

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || actionLoading) return;

    setActionLoading(true);

    try {
      await deleteData(`/requests/${deleteTarget._id}`);

      toast.add({
        title: "Request deleted",
        description: "Your donation request has been deleted successfully.",
        type: "success",
      });

      setDeleteTarget(null);
      refreshRequests();
    } catch (err) {
      toast.add({
        title: "Delete failed",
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
          Please sign in to view your donation requests.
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

  const activeStatusLabel =
    DONATION_REQUEST_STATUS_OPTIONS.find(
      (option) => option.value === statusFilter
    )?.label || "Pending";

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            My Donation Requests
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Track the blood donation requests you have created or accepted.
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
              Donation Requests
            </CardTitle>
            <CardDescription>
              Filter your requests by their current status.
            </CardDescription>
          </div>

          <Tabs
            value={statusFilter}
            onValueChange={(value) =>
              handleStatusFilterChange(value as DonationRequestStatus)
            }
            className="w-full sm:w-auto"
          >
            <TabsList className="grid w-full grid-cols-2 sm:flex sm:w-fit">
              {DONATION_REQUEST_STATUS_OPTIONS.map((option) => (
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
                No {activeStatusLabel.toLowerCase()} requests
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                {emptyMessages[statusFilter]}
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
                      <TableHead>Donor Info</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="px-4 text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {requests.map((request) => {
                      const status = request.status;
                      const owner = isRequestOwner(request);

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
                                    Manage Request
                                  </DropdownMenuLabel>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                  disabled={actionLoading || status === "done"}
                                  onClick={() =>
                                    handleStatusUpdate(request, "done")
                                  }
                                  className="cursor-pointer gap-2 px-2 py-2"
                                >
                                  <CircleCheck className="h-4 w-4" />
                                  Mark as Done
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  disabled={
                                    actionLoading || status === "canceled"
                                  }
                                  onClick={() =>
                                    handleStatusUpdate(request, "canceled")
                                  }
                                  className="cursor-pointer gap-2 px-2 py-2"
                                >
                                  <XCircle className="h-4 w-4" />
                                  Cancel Request
                                </DropdownMenuItem>

                                {owner && (
                                  <>
                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                      disabled={actionLoading}
                                      onClick={() => setEditRequest(request)}
                                      className="cursor-pointer gap-2 px-2 py-2"
                                    >
                                      <Pencil className="h-4 w-4" />
                                      Edit Request
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      variant="destructive"
                                      disabled={actionLoading}
                                      onClick={() => setDeleteTarget(request)}
                                      className="cursor-pointer gap-2 px-2 py-2"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Delete Request
                                    </DropdownMenuItem>
                                  </>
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

      {/* Edit request dialog */}
      <Dialog
        open={editRequest !== null}
        onOpenChange={(open) => {
          if (!open && !actionLoading) setEditRequest(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {editRequest && (
            <form
              key={editRequest._id}
              onSubmit={handleEditSubmit}
              className="space-y-5"
            >
              <DialogHeader>
                <DialogTitle>Edit Donation Request</DialogTitle>
                <DialogDescription>
                  Update the details of your donation request below.
                </DialogDescription>
              </DialogHeader>

              <DonationRequestFields
                defaultValues={editRequest}
                idPrefix="edit-"
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditRequest(null)}
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
                >
                  {actionLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Pencil className="h-4 w-4" />
                  )}
                  {actionLoading ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !actionLoading) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Donation Request?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the request for{" "}
              <span className="font-medium text-gray-900">
                {deleteTarget?.recipientName || "this recipient"}
              </span>
              . This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={actionLoading}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {actionLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              {actionLoading ? "Deleting..." : "Delete Request"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MyDonationRequestsPage;
