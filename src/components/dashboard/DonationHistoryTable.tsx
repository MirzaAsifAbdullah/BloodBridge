"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Inbox,
  LogIn,
  ReceiptText,
  RefreshCw,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getData } from "@/lib/fetch";
import {
  formatBdtAmount,
  formatPaymentDate,
  normalizePaymentStatus,
  paymentStatusStyles,
  type DonationPayment,
} from "@/lib/donation-payment";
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

type DonationHistoryResponse = {
  donations: DonationPayment[];
  total: number;
};

type DonationHistoryTableProps = {
  role: "admin" | "donor" | "volunteer";
};

const roleLabels: Record<string, string> = {
  admin: "Admin",
  donor: "Donor",
  volunteer: "Volunteer",
};

const DonationHistoryTable = ({ role }: DonationHistoryTableProps) => {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isSignedIn = !!session?.user;
  const isAdmin = role === "admin";

  const [donations, setDonations] = useState<DonationPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (sessionPending || !isSignedIn) return;

    let active = true;

    const loadDonations = async () => {
      setLoading(true);

      try {
        const data = await getData<DonationHistoryResponse>(
          "/donations/history",
          { auth: true }
        );

        if (!active) return;

        setDonations(data.donations || []);
        setError("");
      } catch (err) {
        if (!active) return;

        setDonations([]);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your donation history."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDonations();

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
      <Card className="max-w-3xl rounded-2xl border-red-100 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <LogIn className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Sign in required
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Please sign in to view your donation history.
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
    <Card className="w-full rounded-2xl border-red-100 shadow-sm">
      <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ReceiptText className="h-5 w-5" />
          </span>
          <div>
            <CardTitle className="text-xl text-gray-900">
              Donation History
            </CardTitle>
            <CardDescription>
              {isAdmin
                ? "All donations across BloodBridge with their verified payment status."
                : "Your donations and their verified payment status."}
            </CardDescription>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="w-fit border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </CardHeader>

      <CardContent className="pt-0">
        {loading && (
          <div className="space-y-3 py-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-lg bg-gray-100"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Could not load donations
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

        {!loading && !error && donations.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Inbox className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                No donations yet
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Donations will appear here after you start a payment.
              </p>
            </div>
            <Button
              nativeButton={false}
              render={<Link href={`/dashboard/${role}/donate`} />}
              className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
            >
              Make a Donation
            </Button>
          </div>
        )}

        {!loading && !error && donations.length > 0 && (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {isAdmin && <TableHead>Donor</TableHead>}
                  <TableHead>Amount</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donations.map((donation) => {
                  const status = normalizePaymentStatus(
                    donation.paymentStatus
                  );
                  const styles = paymentStatusStyles[status];

                  return (
                    <TableRow key={donation.transactionId}>
                      {isAdmin && (
                        <TableCell>
                          <div className="min-w-0 space-y-1 text-xs">
                            <p className="truncate font-medium text-gray-900">
                              {donation.userName || "Unknown user"}
                            </p>
                            {donation.userEmail ? (
                              <p className="truncate text-gray-500">
                                {donation.userEmail}
                              </p>
                            ) : null}
                            <p className="text-gray-400">
                              {roleLabels[donation.userRole] ||
                                donation.userRole ||
                                "Unknown role"}
                            </p>
                          </div>
                        </TableCell>
                      )}
                      <TableCell className="font-semibold text-gray-900">
                        {"\u09F3"}
                        {formatBdtAmount(donation.amount).replace(" BDT", "")}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs text-gray-700">
                          {donation.transactionId}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={styles.badge}>
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${styles.dot}`}
                          />
                          {styles.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatPaymentDate(donation.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DonationHistoryTable;
