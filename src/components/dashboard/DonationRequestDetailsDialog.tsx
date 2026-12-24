"use client";

import {
  CalendarDays,
  Clock,
  Droplets,
  FileText,
  Hospital,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  UserRound,
} from "lucide-react";
import {
  formatDonationDate,
  getDonationStatusLabel,
  normalizeDonationStatus,
  type DonationRequest,
} from "@/lib/donation";
import DonationStatusBadge from "@/components/dashboard/DonationStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type DonationRequestDetailsDialogProps = {
  request: DonationRequest | null;
  onOpenChange: (open: boolean) => void;
};

type DetailItemProps = {
  icon: typeof UserRound;
  label: string;
  value?: string;
};

const DetailItem = ({ icon: Icon, label, value }: DetailItemProps) => (
  <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-3">
    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
      <Icon className="h-4 w-4" />
    </span>
    <div className="min-w-0">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-0.5 break-words font-medium text-gray-900">
        {value || "Not set"}
      </p>
    </div>
  </div>
);

// Read-only details modal shared across dashboard tables.
const DonationRequestDetailsDialog = ({
  request,
  onOpenChange,
}: DonationRequestDetailsDialogProps) => {
  const status = normalizeDonationStatus(request?.status);

  return (
    <Dialog open={request !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {request && (
          <>
            <DialogHeader>
              <DialogTitle>Donation Request Details</DialogTitle>
              <DialogDescription>
                Complete details for{" "}
                {request.recipientName || "this donation request"}.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50/50 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <Droplets className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-gray-900">
                    {request.recipientName || "Unnamed recipient"}
                  </p>
                  <p className="text-xs text-gray-600">
                    Blood Group: {request.bloodGroup || "Not set"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-red-600 text-sm font-bold text-white hover:bg-red-600">
                  {request.bloodGroup || "N/A"}
                </Badge>
                <DonationStatusBadge status={status} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DetailItem
                icon={UserRound}
                label="Recipient Name"
                value={request.recipientName}
              />
              <DetailItem
                icon={Phone}
                label="Mobile Number"
                value={request.mobileNumber}
              />
              <DetailItem
                icon={MapPin}
                label="District"
                value={request.recipientDistrict}
              />
              <DetailItem
                icon={MapPin}
                label="Upazila"
                value={request.recipientUpazila}
              />
              <DetailItem
                icon={Hospital}
                label="Hospital Name"
                value={request.hospitalName}
              />
              <DetailItem
                icon={CalendarDays}
                label="Donation Date"
                value={
                  request.donationDate
                    ? formatDonationDate(request.donationDate)
                    : ""
                }
              />
              <DetailItem
                icon={Clock}
                label="Donation Time"
                value={request.donationTime}
              />
              <DetailItem
                icon={MessageSquare}
                label="Current Status"
                value={getDonationStatusLabel(status)}
              />
            </div>

            <DetailItem
              icon={FileText}
              label="Full Address"
              value={request.fullAddress}
            />

            {request.donorInfo && (
              <div className="rounded-xl border border-red-100 bg-red-50/50 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-red-700">
                  Donor Info
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <DetailItem
                    icon={UserRound}
                    label="Donor Name"
                    value={request.donorInfo.donorName}
                  />
                  <DetailItem
                    icon={Mail}
                    label="Donor Email"
                    value={request.donorInfo.donorEmail}
                  />
                  <DetailItem
                    icon={Phone}
                    label="Donor Phone Number"
                    value={request.donorInfo.donorPhone}
                  />
                </div>
              </div>
            )}

            <div className="rounded-xl border border-gray-100 bg-white p-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <MessageSquare className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Request Message</p>
                  <p className="mt-0.5 whitespace-pre-wrap break-words font-medium text-gray-900">
                    {request.requestMessage || "Not set"}
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DonationRequestDetailsDialog;
