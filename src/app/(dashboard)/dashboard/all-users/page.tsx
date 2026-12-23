"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Ban,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Inbox,
  Loader2,
  LogIn,
  MoreHorizontal,
  RefreshCw,
  ShieldCheck,
  UserCog,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getData } from "@/lib/fetch";
import { patchData } from "@/lib/action";
import { toast } from "@/components/ui/toast";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type UserRole = "donor" | "volunteer" | "admin";
type UserStatus = "active" | "blocked";

type ManagedUser = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
};

type UsersResponse = {
  users: ManagedUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type PendingAction =
  | { kind: "status"; user: ManagedUser; status: UserStatus }
  | { kind: "role"; user: ManagedUser; role: UserRole };

const PAGE_SIZE = 10;

const roleBadgeClass: Record<UserRole, string> = {
  donor: "border-red-200 bg-red-50 text-red-700",
  volunteer: "border-blue-200 bg-blue-50 text-blue-700",
  admin: "border-purple-200 bg-purple-50 text-purple-700",
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

const capitalize = (value: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : "";

const getPageItems = (
  totalPages: number,
  currentPage: number
): (number | "ellipsis")[] => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  const sortedPages = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const items: (number | "ellipsis")[] = [];

  sortedPages.forEach((page, index) => {
    if (index > 0 && page - sortedPages[index - 1] > 1) {
      items.push("ellipsis");
    }
    items.push(page);
  });

  return items;
};

const AdminAllUsersPage = () => {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const currentUser = session?.user;
  const currentUserId = currentUser?.id || "";
  const currentRole =
    (currentUser as { role?: string } | undefined)?.role || "donor";
  const isAdmin = !!currentUser && currentRole === "admin";

  const [statusFilter, setStatusFilter] = useState<UserStatus>("active");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (sessionPending) return;

    if (!isAdmin) return;

    let active = true;

    const loadUsers = async () => {
      setLoading(true);

      try {
        const data = await getData<UsersResponse>(
          `/users?status=${statusFilter}&page=${page}&limit=${PAGE_SIZE}`
        );

        if (!active) return;

        // If the current page became empty after an action, go back to the last page.
        if (data.totalPages > 0 && page > data.totalPages) {
          setPage(data.totalPages);
          return;
        }

        setUsers(data.users || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 0);
        setError("");
      } catch (err) {
        if (!active) return;

        setUsers([]);
        setTotal(0);
        setTotalPages(0);
        setError(
          err instanceof Error ? err.message : "Failed to load users."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadUsers();

    return () => {
      active = false;
    };
  }, [sessionPending, isAdmin, statusFilter, page, reloadKey]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const handleStatusFilterChange = (nextStatus: UserStatus) => {
    if (nextStatus === statusFilter) return;
    setLoading(true);
    setError("");
    setPage(1);
    setStatusFilter(nextStatus);
  };

  const handleConfirmAction = async () => {
    if (!pendingAction || actionLoading) return;

    const action = pendingAction;
    const targetUser = action.user;

    setActionLoading(true);

    try {
      if (action.kind === "status") {
        await patchData(
          `/users/${encodeURIComponent(targetUser._id)}/status`,
          { status: action.status }
        );

        toast.add({
          title: action.status === "blocked" ? "User blocked" : "User unblocked",
          description: `${targetUser.name || targetUser.email} is now ${action.status}.`,
          type: "success",
        });
      } else {
        await patchData(`/users/${encodeURIComponent(targetUser._id)}/role`, {
          role: action.role,
        });

        toast.add({
          title: "Role updated",
          description: `${targetUser.name || targetUser.email} is now ${action.role}.`,
          type: "success",
        });
      }

      setPendingAction(null);
      setLoading(true);
      setReloadKey((key) => key + 1);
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
          Please sign in with an admin account to manage users.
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

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          Admin access required
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Only admins can view and manage all users.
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

  const pageItems = getPageItems(totalPages, page);
  const startItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, total);

  const dialogContent = (() => {
    if (!pendingAction) return null;

    if (pendingAction.kind === "status") {
      const blocking = pendingAction.status === "blocked";
      return {
        title: blocking ? "Block this user?" : "Unblock this user?",
        description: blocking
          ? `${pendingAction.user.name || "This user"} will be marked as blocked and will lose active account access.`
          : `${pendingAction.user.name || "This user"} will be marked as active again.`,
        confirmLabel: blocking ? "Block User" : "Unblock User",
        destructive: blocking,
      };
    }

    const roleLabel =
      pendingAction.role === "admin" ? "an admin" : "a volunteer";

    return {
      title: `Make ${roleLabel}?`,
      description: `${pendingAction.user.name || "This user"} will get the ${pendingAction.role} role immediately.`,
      confirmLabel:
        pendingAction.role === "admin" ? "Make Admin" : "Make Volunteer",
      destructive: false,
    };
  })();

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">All Users</h1>
          <p className="mt-1 text-sm text-gray-600">
            View users and manage their roles and account status.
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

      <Card className="rounded-2xl border-red-100 shadow-sm">
        <CardHeader className="flex flex-col gap-4 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg text-gray-900">User List</CardTitle>
            <CardDescription>
              Filter users by active or blocked status.
            </CardDescription>
          </div>

          <Tabs
            value={statusFilter}
            onValueChange={(value) =>
              handleStatusFilterChange(value as UserStatus)
            }
          >
            <TabsList>
              <TabsTrigger
                value="active"
                className="cursor-pointer px-3 data-active:bg-red-50 data-active:text-red-700"
              >
                Active
              </TabsTrigger>
              <TabsTrigger
                value="blocked"
                className="cursor-pointer px-3 data-active:bg-red-50 data-active:text-red-700"
              >
                Blocked
              </TabsTrigger>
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
                Could not load users
              </h2>
              <p className="mt-2 text-sm text-gray-600">{error}</p>
              <Button
                type="button"
                onClick={handleRefresh}
                className="mt-5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </Button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && users.length === 0 && (
            <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <Inbox className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-gray-900">
                No {statusFilter} users found
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                {statusFilter === "active"
                  ? "There are no active users to show right now."
                  : "There are no blocked users to show right now."}
              </p>
            </div>
          )}

          {/* Users table */}
          {!loading && !error && users.length > 0 && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl border border-gray-100">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/70 hover:bg-gray-50/70">
                      <TableHead className="px-4">User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="px-4 text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {users.map((user) => {
                      const isSelf = user._id === currentUserId;
                      const role = (user.role || "donor") as UserRole;
                      const status = (user.status || "active") as UserStatus;

                      return (
                        <TableRow
                          key={user._id}
                          className="hover:bg-red-50/30"
                        >
                          <TableCell className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <Avatar className="size-9">
                                {user.image ? (
                                  <AvatarImage
                                    src={user.image}
                                    alt={user.name || "User avatar"}
                                  />
                                ) : null}
                                <AvatarFallback className="bg-red-50 text-sm font-semibold text-red-700">
                                  {getInitials(user.name || "")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <p className="max-w-48 truncate font-medium text-gray-900">
                                  {user.name || "Unnamed user"}
                                  {isSelf ? (
                                    <span className="ml-1.5 text-xs font-normal text-gray-500">
                                      (You)
                                    </span>
                                  ) : null}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="text-gray-600">
                            <span
                              className="block max-w-60 truncate"
                              title={user.email}
                            >
                              {user.email || "Not set"}
                            </span>
                          </TableCell>

                          <TableCell>
                            <Badge
                              variant="outline"
                              className={roleBadgeClass[role]}
                            >
                              {capitalize(role)}
                            </Badge>
                          </TableCell>

                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                status === "active"
                                  ? "border-green-200 bg-green-50 text-green-700"
                                  : "border-red-200 bg-red-50 text-red-700"
                              }
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  status === "active"
                                    ? "bg-green-500"
                                    : "bg-red-500"
                                }`}
                              />
                              {capitalize(status)}
                            </Badge>
                          </TableCell>

                          <TableCell className="px-4 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                aria-label={`Actions for ${user.name || user.email}`}
                                disabled={actionLoading}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200 disabled:pointer-events-none disabled:opacity-50"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </DropdownMenuTrigger>

                              <DropdownMenuContent align="end" className="w-52">
                                {isSelf ? (
                                  <DropdownMenuItem
                                    disabled
                                    className="gap-2 px-2 py-2"
                                  >
                                    <UserRound className="h-4 w-4" />
                                    You cannot modify yourself
                                  </DropdownMenuItem>
                                ) : (
                                  <>
                                    {status === "active" ? (
                                      <DropdownMenuItem
                                        variant="destructive"
                                        onClick={() =>
                                          setPendingAction({
                                            kind: "status",
                                            user,
                                            status: "blocked",
                                          })
                                        }
                                        className="cursor-pointer gap-2 px-2 py-2"
                                      >
                                        <Ban className="h-4 w-4" />
                                        Block User
                                      </DropdownMenuItem>
                                    ) : (
                                      <DropdownMenuItem
                                        onClick={() =>
                                          setPendingAction({
                                            kind: "status",
                                            user,
                                            status: "active",
                                          })
                                        }
                                        className="cursor-pointer gap-2 px-2 py-2"
                                      >
                                        <CircleCheck className="h-4 w-4" />
                                        Unblock User
                                      </DropdownMenuItem>
                                    )}

                                    {(role === "donor" ||
                                      role === "volunteer") && (
                                      <DropdownMenuSeparator />
                                    )}

                                    {role === "donor" && (
                                      <>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setPendingAction({
                                              kind: "role",
                                              user,
                                              role: "volunteer",
                                            })
                                          }
                                          className="cursor-pointer gap-2 px-2 py-2"
                                        >
                                          <UserCog className="h-4 w-4" />
                                          Make Volunteer
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setPendingAction({
                                              kind: "role",
                                              user,
                                              role: "admin",
                                            })
                                          }
                                          className="cursor-pointer gap-2 px-2 py-2"
                                        >
                                          <ShieldCheck className="h-4 w-4" />
                                          Make Admin
                                        </DropdownMenuItem>
                                      </>
                                    )}

                                    {role === "volunteer" && (
                                      <DropdownMenuItem
                                        onClick={() =>
                                          setPendingAction({
                                            kind: "role",
                                            user,
                                            role: "admin",
                                          })
                                        }
                                        className="cursor-pointer gap-2 px-2 py-2"
                                      >
                                        <ShieldCheck className="h-4 w-4" />
                                        Make Admin
                                      </DropdownMenuItem>
                                    )}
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

              {/* Pagination */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500">
                  Showing {startItem}-{endItem} of {total} users
                </p>

                {totalPages > 1 && (
                  <Pagination className="mx-0 w-auto justify-start sm:justify-end">
                    <PaginationContent>
                      <PaginationItem>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={page <= 1 || loading}
                          onClick={() =>
                            setPage((current) => Math.max(1, current - 1))
                          }
                          className="gap-1"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </Button>
                      </PaginationItem>

                      {pageItems.map((item, index) =>
                        item === "ellipsis" ? (
                          <PaginationItem key={`ellipsis-${index}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        ) : (
                          <PaginationItem key={item}>
                            <Button
                              type="button"
                              variant={item === page ? "outline" : "ghost"}
                              size="icon"
                              disabled={loading}
                              onClick={() => setPage(item)}
                              aria-current={
                                item === page ? "page" : undefined
                              }
                              className={
                                item === page
                                  ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-50 hover:text-red-700"
                                  : ""
                              }
                            >
                              {item}
                            </Button>
                          </PaginationItem>
                        )
                      )}

                      <PaginationItem>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={page >= totalPages || loading}
                          onClick={() =>
                            setPage((current) =>
                              Math.min(totalPages, current + 1)
                            )
                          }
                          className="gap-1"
                        >
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation dialog */}
      <AlertDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open && !actionLoading) {
            setPendingAction(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogContent?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogContent?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmAction}
              disabled={actionLoading}
              className={
                dialogContent?.destructive
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
              }
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                dialogContent?.confirmLabel
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminAllUsersPage;
