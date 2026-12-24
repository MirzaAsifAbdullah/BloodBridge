"use client";

import { useState } from "react";
import { HeartHandshake, Loader2 } from "lucide-react";
import { postData } from "@/lib/action";
import { toast } from "@/components/ui/toast";
import { inputClass } from "@/components/dashboard/DonationRequestFields";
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
import { Textarea } from "@/components/ui/textarea";

const MIN_DONATION_BDT = 10;
const MAX_DONATION_BDT = 500000;
const MESSAGE_MAX_LENGTH = 500;
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

type InitiateDonationResponse = {
  gatewayUrl: string;
  transactionId: string;
};

const formatBdt = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 2 });

const DonationForm = () => {
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [amountError, setAmountError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validateAmount = (rawAmount: string): number | null => {
    const trimmed = rawAmount.trim();

    if (!trimmed) {
      setAmountError("Please enter a donation amount.");
      return null;
    }

    if (!AMOUNT_PATTERN.test(trimmed)) {
      setAmountError("Enter a valid amount with up to 2 decimal places.");
      return null;
    }

    const numericAmount = Number(trimmed);

    if (!Number.isFinite(numericAmount)) {
      setAmountError("Enter a valid donation amount.");
      return null;
    }

    if (numericAmount < MIN_DONATION_BDT) {
      setAmountError(
        `Minimum donation is ${formatBdt(MIN_DONATION_BDT)} BDT.`
      );
      return null;
    }

    if (numericAmount > MAX_DONATION_BDT) {
      setAmountError(
        `Maximum donation is ${formatBdt(MAX_DONATION_BDT)} BDT.`
      );
      return null;
    }

    setAmountError("");
    return numericAmount;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    const validAmount = validateAmount(amount);
    if (validAmount === null) return;

    setSubmitting(true);

    try {
      const response = await postData<InitiateDonationResponse>(
        "/donations/initiate",
        {
          amount: validAmount,
          message: message.trim(),
        }
      );

      if (!response?.gatewayUrl || !response?.transactionId) {
        throw new Error("Payment gateway did not return a checkout URL.");
      }

      toast.add({
        title: "Redirecting to SSLCommerz",
        description: `Continue your ${formatBdt(validAmount)} BDT donation on the secure payment page.`,
        type: "info",
      });

      window.location.assign(response.gatewayUrl);
    } catch (error) {
      setSubmitting(false);
      toast.add({
        title: "Could not start payment",
        description:
          error instanceof Error
            ? error.message
            : "Failed to start payment. Please try again.",
        type: "error",
      });
    }
  };

  return (
    <Card className="max-w-3xl rounded-2xl border-red-100 shadow-sm">
      <CardHeader className="border-b border-gray-100">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <div>
            <CardTitle className="text-xl text-gray-900">
              Make a Donation
            </CardTitle>
            <CardDescription>
              Support BloodBridge with a secure donation in BDT.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="donation-amount">Donation Amount (BDT) *</Label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-gray-500">
                  ৳
                </span>
                <Input
                  id="donation-amount"
                  name="amount"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="Enter amount"
                  value={amount}
                  disabled={submitting}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    if (amountError) setAmountError("");
                  }}
                  aria-invalid={!!amountError}
                  aria-describedby={
                    amountError ? "donation-amount-error" : "donation-amount-help"
                  }
                  className={`${inputClass} pl-8`}
                />
              </div>
              {amountError ? (
                <p
                  id="donation-amount-error"
                  role="alert"
                  className="text-xs font-medium text-red-600"
                >
                  {amountError}
                </p>
              ) : (
                <p
                  id="donation-amount-help"
                  className="text-xs text-gray-500"
                >
                  Minimum {formatBdt(MIN_DONATION_BDT)} BDT — maximum{" "}
                  {formatBdt(MAX_DONATION_BDT)} BDT.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="donation-message">
                  Donation Message (Optional)
                </Label>
                <span className="text-xs text-gray-400">
                  {message.length}/{MESSAGE_MAX_LENGTH}
                </span>
              </div>
              <Textarea
                id="donation-message"
                name="message"
                rows={4}
                maxLength={MESSAGE_MAX_LENGTH}
                disabled={submitting}
                placeholder="Write a message of support (optional)"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className={`${inputClass} min-h-24 resize-y py-2`}
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              You will be redirected to SSLCommerz to complete the payment
              securely.
            </p>
            <Button
              type="submit"
              disabled={submitting}
              className="h-10 w-full bg-gradient-to-r from-red-600 to-red-500 px-6 text-sm font-semibold text-white shadow-sm shadow-red-200 hover:from-red-700 hover:to-red-600 sm:w-auto"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <HeartHandshake className="h-4 w-4" />
              )}
              {submitting ? "Redirecting..." : "Donate"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default DonationForm;
