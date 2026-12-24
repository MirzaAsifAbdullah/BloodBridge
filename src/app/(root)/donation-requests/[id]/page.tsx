"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CircleCheck,
  Clock,
  Droplets,
  FileText,
  HeartPulse,
  Hospital,
  Loader2,
  LogIn,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getData } from "@/lib/fetch";
import { patchData } from "@/lib/action";
import { toast } from "@/components/ui/toast";
import {
  formatDonationDate,
  getDonationStatusLabel,
  type DonationRequest,
} from "@/lib/donation";
import { inputClass } from "@/components/dashboard/DonationRequestFields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type RequestResponse = {
  request: DonationRequest;
};

type AcceptResponse = {
  message: string;
  request: DonationRequest;
};

const ALLOWED_DONATE_ROLES = ["donor", "admin", "volunteer"];

const DonationRequestDetailsContent = () => {
  const params = useParams();
  const id = String(params.id ?? "");
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user;
  const userId = user?.id;
  const userRole = String(
    (user as { role?: string } | undefined)?.role || "donor"
  )
    .trim()
    .toLowerCase();
  const canUseDonateRole = ALLOWED_DONATE_ROLES.includes(userRole);

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [donateDialogOpen, setDonateDialogOpen] = useState(false);
  const [donorPhone, setDonorPhone] = useState("");
  const [dialogError, setDialogError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [acceptedMessage, setAcceptedMessage] = useState("");

  useEffect(() => {
    if (sessionPending) return;

    let active = true;

    const loadRequest = async () => {
      try {
        const data = await getData<RequestResponse>(
          `/requests/${encodeURIComponent(id)}`,
          // Only request a token for signed-in users. Logged-out visitors can
          // still fetch public pending requests without touching the token endpoint.
          { auth: !!userId }
        );
        if (!active) return;

        setRequest(data.request);
        setError("");
      } catch (err) {
        if (!active) return;

        setRequest(null);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load this donation request."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRequest();

    return () => {
      active = false;
    };
  }, [id, reloadKey, sessionPending, userId]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((count) => count + 1);
  };

  const handleOpenDonateDialog = () => {
    setDialogError("");
    setDonateDialogOpen(true);
  };

  const handleDonateDialogChange = (open: boolean) => {
    if (submitting) return;
    setDonateDialogOpen(open);
    if (!open) setDialogError("");
  };

  const handleDonateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedPhone = donorPhone.trim();

    if (!trimmedPhone) {
      setDialogError("Donor phone number is required.");
      return;
    }

    if (
      trimmedPhone.length < 6 ||
      trimmedPhone.length > 20 ||
      !/^[0-9+\-\s()]+$/.test(trimmedPhone)
    ) {
      setDialogError("Please enter a valid donor phone number.");
      return;
    }

    setSubmitting(true);
    setDialogError("");

    try {
      const data = await patchData<AcceptResponse>(
        `/requests/${encodeURIComponent(id)}/accept`,
        { donorPhone: trimmedPhone }
      );

      setRequest(data.request);
      setAcceptedMessage(
        "Thank you! You have successfully accepted this donation request and are now the assigned donor."
      );
      setDonorPhone("");
      setDonateDialogOpen(false);

      toast.add({
        title: "Request accepted",
        description:
          "You are now the assigned donor for this donation request.",
        type: "success",
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to accept this donation request.";

      toast.add({
        title: "Could not accept request",
        description: message,
        type: "error",
      });

      if (/already|no longer pending/i.test(message)) {
        setDonateDialogOpen(false);
        handleRetry();
      } else {
        setDialogError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isPending = request?.status === "pending";
  const hasDonorInfo = !!request?.donorInfo;
  const isAssignedDonor =
    !!user && !!request?.donorInfo && request.donorInfo.donorId === user.id;

  return (
    <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/donation-requests"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-red-700 transition-colors hover:text-red-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Donation Requests
      </Link>

      {/* Loading state */}
      {(sessionPending || loading) && (
        <div className="h-96 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm" />
      )}

      {/* Login required for private requests */}
      {!sessionPending &&
        !loading &&
        !user &&
        error &&
        /sign in/i.test(error) && (
          <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <LogIn className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-gray-900">
              Sign in required
            </h2>
            <p className="mt-2 text-sm text-gray-600">{error}</p>
            <Button
              nativeButton={false}
              render={<Link href="/sign-in" />}
              className="mt-5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
            >
              Go to Sign In
            </Button>
          </div>
        )}

      {/* Error / not authorized state */}
      {!sessionPending &&
        !loading &&
        error &&
        (!!user || !/sign in/i.test(error)) && (
          <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-gray-900">
              Could not load request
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

      {/* Request details */}
      {!sessionPending && !loading && !error && request && (
        <Card className="overflow-hidden rounded-2xl border-red-100 shadow-sm">
          <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-7 text-white sm:px-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 sm:flex">
                  <Droplets className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-red-100">
                    Donation Request
                  </p>
                  <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                    {request.recipientName}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-red-100">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {request.recipientDistrict}, {request.recipientUpazila}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-white text-sm font-bold text-red-700 hover:bg-white">
                  {request.bloodGroup}
                </Badge>
                <Badge className="bg-white/15 text-xs font-medium text-white hover:bg-white/15">
                  {getDonationStatusLabel(request.status)}
                </Badge>
              </div>
            </div>
          </div>

          <CardContent className="space-y-8 p-6 sm:p-8">
            {/* Success message after accepting */}
            {acceptedMessage && (
              <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                <p className="font-medium">{acceptedMessage}</p>
              </div>
            )}

            {/* I Can Donate action */}
            {isPending && !hasDonorInfo && (
              <div className="rounded-xl border border-red-100 bg-red-50/60 p-5">
                {!user && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-semibold text-gray-900">
                        Want to donate for this request?
                      </h2>
                      <p className="mt-1 text-sm text-gray-600">
                        Sign in as a donor, volunteer, or admin to accept this
                        request.
                      </p>
                    </div>
                    <Button
                      nativeButton={false}
                      render={<Link href="/sign-in" />}
                      variant="outline"
                      className="w-fit border-red-200 bg-white text-red-700 hover:bg-red-50 hover:text-red-800"
                    >
                      <LogIn className="h-4 w-4" />
                      Sign In to Donate
                    </Button>
                  </div>
                )}

                {user && canUseDonateRole && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-semibold text-gray-900">
                        Can you donate blood for this request?
                      </h2>
                      <p className="mt-1 text-sm text-gray-600">
                        Accept the request and the requester will see your
                        contact information.
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={handleOpenDonateDialog}
                      className="w-fit bg-gradient-to-r from-red-600 to-red-500 text-white shadow-sm shadow-red-200 hover:from-red-700 hover:to-red-600"
                    >
                      <HeartPulse className="h-4 w-4" />
                      I Can Donate
                    </Button>
                  </div>
                )}

                {user && !canUseDonateRole && (
                  <p className="text-sm text-gray-600">
                    Only donors, volunteers, and admins can accept donation
                    requests.
                  </p>
                )}
              </div>
            )}

            {/* Recipient details */}
            <div>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-red-700">
                Recipient Details
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3 text-sm">
                  <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Recipient Name</p>
                    <p className="font-medium text-gray-900">
                      {request.recipientName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Blood Group</p>
                    <p className="font-medium text-gray-900">
                      {request.bloodGroup}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Mobile Number</p>
                    <p className="font-medium text-gray-900">
                      {request.mobileNumber || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">District & Upazila</p>
                    <p className="font-medium text-gray-900">
                      {request.recipientDistrict}, {request.recipientUpazila}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <Hospital className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Hospital Name</p>
                    <p className="font-medium text-gray-900">
                      {request.hospitalName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Full Address</p>
                    <p className="font-medium text-gray-900">
                      {request.fullAddress}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Donor information */}
            {request.donorInfo && (
              <div className="border-t border-gray-100 pt-6">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-red-700">
                    Donor Information
                  </h2>
                  {isAssignedDonor && (
                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                      You are the assigned donor
                    </Badge>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex items-start gap-3 text-sm">
                    <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div>
                      <p className="text-xs text-gray-500">Donor Name</p>
                      <p className="font-medium text-gray-900">
                        {request.donorInfo.donorName || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-sm">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Donor Email</p>
                      <p className="break-all font-medium text-gray-900">
                        {request.donorInfo.donorEmail || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-sm">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div>
                      <p className="text-xs text-gray-500">
                        Donor Phone Number
                      </p>
                      <p className="font-medium text-gray-900">
                        {request.donorInfo.donorPhone || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Donation date & time */}
            <div className="border-t border-gray-100 pt-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-red-700">
                Donation Schedule
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3 text-sm">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Donation Date</p>
                    <p className="font-medium text-gray-900">
                      {formatDonationDate(request.donationDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Donation Time</p>
                    <p className="font-medium text-gray-900">
                      {request.donationTime}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Requester */}
            <div className="border-t border-gray-100 pt-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-red-700">
                Requester
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3 text-sm">
                  <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Requested By</p>
                    <p className="font-medium text-gray-900">
                      {request.requesterName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">Requester Email</p>
                    <p className="break-all font-medium text-gray-900">
                      {request.requesterEmail || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Optional message */}
            {request.requestMessage && (
              <div className="border-t border-gray-100 pt-6">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-red-700">
                  Request Message
                </h2>
                <div className="flex items-start gap-3 rounded-xl bg-red-50/60 p-4 text-sm">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <p className="whitespace-pre-line text-gray-800">
                    {request.requestMessage}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* I Can Donate dialog */}
      <Dialog open={donateDialogOpen} onOpenChange={handleDonateDialogChange}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleDonateSubmit} className="space-y-5">
            <DialogHeader>
              <DialogTitle>I Can Donate</DialogTitle>
              <DialogDescription>
                Confirm your information to accept this donation request.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="i-can-donate-name">Donor Name</Label>
                <Input
                  id="i-can-donate-name"
                  type="text"
                  value={user?.name || ""}
                  readOnly
                  className={`${inputClass} bg-gray-50 text-gray-600`}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="i-can-donate-email">Donor Email</Label>
                <Input
                  id="i-can-donate-email"
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  className={`${inputClass} bg-gray-50 text-gray-600`}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="i-can-donate-phone">
                  Donor Phone Number *
                </Label>
                <Input
                  id="i-can-donate-phone"
                  type="tel"
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  placeholder="e.g. 01712345678"
                  required
                  disabled={submitting}
                  className={inputClass}
                />
              </div>

              {dialogError && (
                <p className="text-sm font-medium text-red-600">
                  {dialogError}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDonateDialogChange(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <HeartPulse className="h-4 w-4" />
                )}
                {submitting ? "Submitting..." : "Submit"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
};

const DonationRequestDetailsPage = () => {
  return (
    <Suspense
      fallback={
        <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm" />
        </section>
      }
    >
      <DonationRequestDetailsContent />
    </Suspense>
  );
};

export default DonationRequestDetailsPage;
