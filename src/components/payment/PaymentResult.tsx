"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Ban,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { ApiError } from "@/lib/api";
import { getData } from "@/lib/fetch";
import {
  formatBdtAmount,
  formatPaymentDate,
  normalizePaymentStatus,
  type DonationPayment,
  type DonationPaymentStatus,
} from "@/lib/donation-payment";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PaymentResultProps = {
  expectedStatus: DonationPaymentStatus;
};

type DonationStatusResponse = {
  donation: DonationPayment;
};

const statusContent: Record<
  DonationPaymentStatus,
  {
    title: string;
    description: string;
    icon: typeof CheckCircle2;
    iconClass: string;
    badgeClass: string;
    label: string;
  }
> = {
  success: {
    title: "Payment successful",
    description:
      "SSLCommerz has verified this payment and BloodBridge has recorded your donation.",
    icon: CheckCircle2,
    iconClass: "bg-green-50 text-green-600",
    badgeClass: "border-green-200 bg-green-50 text-green-700",
    label: "Verified success",
  },
  pending: {
    title: "Payment pending",
    description:
      "SSLCommerz has not confirmed this payment yet. This page will show success only after the payment is verified by our server.",
    icon: Clock,
    iconClass: "bg-amber-50 text-amber-600",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    label: "Pending verification",
  },
  failed: {
    title: "Payment failed",
    description:
      "This payment was not completed successfully. No successful payment was verified for this transaction.",
    icon: XCircle,
    iconClass: "bg-red-50 text-red-600",
    badgeClass: "border-red-200 bg-red-50 text-red-700",
    label: "Failed",
  },
  cancelled: {
    title: "Payment cancelled",
    description:
      "This payment was cancelled before completion. No payment was verified for this transaction.",
    icon: Ban,
    iconClass: "bg-gray-100 text-gray-600",
    badgeClass: "border-gray-200 bg-gray-50 text-gray-700",
    label: "Cancelled",
  },
};

const PaymentResult = ({ expectedStatus }: PaymentResultProps) => {
  const searchParams = useSearchParams();
  const transactionId = (searchParams.get("tran_id") || "").trim();

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user;
  const userRole = String(
    (user as { role?: string } | undefined)?.role || ""
  ).toLowerCase();
  const dashboardHref = userRole ? `/dashboard/${userRole}` : "/dashboard";
  const historyHref = userRole
    ? `/dashboard/${userRole}/donations`
    : "/dashboard";

  const [donation, setDonation] = useState<DonationPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError("");
    setErrorStatus(null);
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    if (sessionPending || !transactionId || !user) return;

    let active = true;

    const loadStatus = async () => {
      setLoading(true);

      try {
        const data = await getData<DonationStatusResponse>(
          `/donations/status/${encodeURIComponent(transactionId)}`,
          { auth: true }
        );

        if (!active) return;

        setDonation(data.donation);
        setError("");
        setErrorStatus(null);
      } catch (err) {
        if (!active) return;

        setDonation(null);
        if (err instanceof ApiError) {
          setErrorStatus(err.status);
          setError(
            err.status === 401
              ? "Your session could not verify this payment. Please sign in again."
              : err.status === 404
                ? "No donation was found for this transaction ID under your account."
                : err.message
          );
        } else {
          setErrorStatus(null);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to verify the payment status. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStatus();

    return () => {
      active = false;
    };
  }, [sessionPending, user, transactionId, reloadKey]);

  const prerequisiteError = !transactionId
    ? "No transaction ID was provided, so the payment status cannot be verified."
    : !user
      ? "Sign in with the account that made this donation to verify its payment status."
      : "";
  const prerequisiteStatus = !transactionId ? null : !user ? 401 : null;
  const displayedError = prerequisiteError || error;
  const displayedErrorStatus = prerequisiteError ? prerequisiteStatus : errorStatus;

  if (sessionPending || (!prerequisiteError && loading)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
        <Card className="w-full max-w-lg rounded-2xl border-red-100 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Loader2 className="h-7 w-7 animate-spin" />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                Verifying payment status
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Fetching the verified transaction status from BloodBridge.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!donation) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
        <Card className="w-full max-w-lg rounded-2xl border-red-100 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <ShieldAlert className="h-7 w-7" />
            </span>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Unable to verify payment
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                {displayedError ||
                  "We could not verify the payment status for this transaction."}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              {displayedErrorStatus === 401 ? (
                <Button
                  nativeButton={false}
                  render={<Link href="/sign-in" />}
                  className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
                >
                  Sign In
                </Button>
              ) : displayedErrorStatus ? (
                <Button
                  type="button"
                  onClick={handleRetry}
                  variant="outline"
                  className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try Again
                </Button>
              ) : null}
              <Button
                nativeButton={false}
                render={<Link href={user ? dashboardHref : "/"} />}
                variant="outline"
              >
                {user ? "Back to Dashboard" : "Back to Home"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const actualStatus = normalizePaymentStatus(donation.paymentStatus);
  const content = statusContent[actualStatus];
  const StatusIcon = content.icon;
  const verifiedSuccess = actualStatus === "success";

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-xl rounded-2xl border-red-100 shadow-sm">
        <CardHeader className="border-b border-gray-100">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${content.iconClass}`}
            >
              <StatusIcon className="h-6 w-6" />
            </span>
            <div>
              <CardTitle className="text-xl text-gray-900">
                {content.title}
              </CardTitle>
              <CardDescription>
                Verified status from the BloodBridge server
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          <p className="text-sm text-gray-600">{content.description}</p>

          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${content.badgeClass}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                verifiedSuccess
                  ? "bg-green-500"
                  : actualStatus === "pending"
                    ? "bg-amber-500"
                    : actualStatus === "failed"
                      ? "bg-red-500"
                      : "bg-gray-500"
              }`}
            />
            {content.label}
          </span>

          <dl className="grid gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Amount
              </dt>
              <dd className="mt-1 font-semibold text-gray-900">
                {"\u09F3"}
                {formatBdtAmount(donation.amount).replace(" BDT", "")}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Payment Status
              </dt>
              <dd className="mt-1 font-semibold text-gray-900">
                {statusContent[actualStatus].label}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Transaction ID
              </dt>
              <dd className="mt-1 break-all font-mono text-xs text-gray-800">
                {donation.transactionId}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Date
              </dt>
              <dd className="mt-1 text-gray-900">
                {formatPaymentDate(donation.createdAt)}
              </dd>
            </div>
            {donation.message ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Message
                </dt>
                <dd className="mt-1 whitespace-pre-wrap text-gray-800">
                  {donation.message}
                </dd>
              </div>
            ) : null}
          </dl>

          {expectedStatus !== actualStatus && actualStatus === "pending" ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              The browser redirect does not confirm a payment. This transaction
              is still awaiting verified confirmation from SSLCommerz.
            </p>
          ) : null}

          <div className="flex flex-col gap-2 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
            <Button
              nativeButton={false}
              render={<Link href={dashboardHref} />}
              className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
            >
              <HeartHandshake className="h-4 w-4" />
              Back to Dashboard
            </Button>
            <Button
              type="button"
              onClick={handleRetry}
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Status
            </Button>
            <Button
              nativeButton={false}
              render={<Link href={historyHref} />}
              variant="outline"
            >
              <ReceiptText className="h-4 w-4" />
              Donation History
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentResult;
