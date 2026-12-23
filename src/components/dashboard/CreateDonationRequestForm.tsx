"use client";

import { useState } from "react";
import Link from "next/link";
import { HeartPulse, Send } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { postData } from "@/lib/action";
import { toast } from "@/components/ui/toast";
import DonationRequestFields, {
  inputClass,
  requiredRequestFields,
} from "@/components/dashboard/DonationRequestFields";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Shared by both donor and volunteer dashboards.
const CreateDonationRequestForm = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);
    const values = Object.fromEntries(formData.entries());

    if (!user) {
      toast.add({
        title: "Not signed in",
        description: "Please sign in to create a donation request.",
        type: "error",
      });
      return;
    }

    // Check required fields before submitting
    for (const field of requiredRequestFields) {
      const value = String(values[field.key] ?? "").trim();
      if (!value) {
        toast.add({
          title: "Missing information",
          description: `Please enter ${field.label}.`,
          type: "error",
        });
        return;
      }
    }

    const payload = {
      // Temporary: sent from the Better Auth session until JWT middleware is added
      requesterId: user.id || "",
      requesterName: user.name || "",
      requesterEmail: user.email || "",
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
      status: "pending",
    };

    setLoading(true);

    try {
      await postData("/requests", payload);

      toast.add({
        title: "Request created",
        description: "Your donation request has been submitted successfully.",
        type: "success",
      });

      form.reset();
    } catch (error) {
      toast.add({
        title: "Submission failed",
        description:
          error instanceof Error ? error.message : "Something went wrong",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="h-64 max-w-3xl animate-pulse rounded-2xl bg-white shadow-sm" />
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-gray-600">
          Please sign in to create a donation request.
        </p>
        <Link
          href="/sign-in"
          className="mt-4 inline-block text-sm font-semibold text-red-600 hover:text-red-700"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <Card className="max-w-3xl rounded-2xl border-red-100 shadow-sm">
      <CardHeader className="border-b border-gray-100">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <HeartPulse className="h-5 w-5" />
          </span>
          <div>
            <CardTitle className="text-xl text-gray-900">
              Create Donation Request
            </CardTitle>
            <CardDescription>
              Fill in the details below to request blood from donors.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Requester info (from logged-in user, read-only) */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-red-700">
              Requester Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="requester-name">Requester Name</Label>
                <Input
                  id="requester-name"
                  type="text"
                  value={user.name || ""}
                  readOnly
                  disabled
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="requester-email">Requester Email</Label>
                <Input
                  id="requester-email"
                  type="email"
                  value={user.email || ""}
                  readOnly
                  disabled
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Recipient + medical details */}
          <div className="space-y-4 border-t border-gray-100 pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-red-700">
              Recipient Details
            </h2>

            <DonationRequestFields />
          </div>

          <div className="flex justify-end border-t border-gray-100 pt-5">
            <Button
              type="submit"
              disabled={loading}
              className="h-10 bg-gradient-to-r from-red-600 to-red-500 px-6 text-sm font-semibold text-white shadow-sm shadow-red-200 hover:from-red-700 hover:to-red-600"
            >
              <Send className="h-4 w-4" />
              {loading ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreateDonationRequestForm;
