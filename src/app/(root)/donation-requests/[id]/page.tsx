"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Clock,
  Droplets,
  FileText,
  Hospital,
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
import { formatDonationDate, type DonationRequest } from "@/lib/donation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type RequestResponse = {
  request: DonationRequest;
};

const DonationRequestDetailsContent = () => {
  const params = useParams();
  const id = String(params.id ?? "");
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user;

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (sessionPending || !user) return;

    let active = true;

    const loadRequest = async () => {
      try {
        const data = await getData<RequestResponse>(
          `/api/requests/${encodeURIComponent(id)}`
        );
        if (!active) return;

        setRequest(data.request);
        setError("");
      } catch (err) {
        if (!active) return;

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
  }, [id, reloadKey, sessionPending, user]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((count) => count + 1);
  };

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
      {(sessionPending || (user && loading)) && (
        <div className="h-96 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm" />
      )}

      {/* Login required state */}
      {!sessionPending && !user && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <LogIn className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Sign in required
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Please sign in to view the details of this donation request.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/sign-in" />}
            className="mt-5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
          >
            Go to Sign In
          </Button>
        </div>
      )}

      {/* Error / not found state */}
      {!sessionPending && user && !loading && error && (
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
      {!sessionPending && user && !loading && !error && request && (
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
                <Badge className="bg-white/15 text-xs font-medium capitalize text-white hover:bg-white/15">
                  {request.status}
                </Badge>
              </div>
            </div>
          </div>

          <CardContent className="space-y-8 p-6 sm:p-8">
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
