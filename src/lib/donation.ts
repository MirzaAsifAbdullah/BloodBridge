export type DonationRequestStatus =
  | "pending"
  | "in-progress"
  | "done"
  | "canceled";

export const DONATION_REQUEST_STATUS_OPTIONS: {
  value: DonationRequestStatus;
  label: string;
}[] = [
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export const getDonationStatusLabel = (status?: string) => {
  const normalized = normalizeDonationStatus(status);
  return (
    DONATION_REQUEST_STATUS_OPTIONS.find((option) => option.value === normalized)
      ?.label || "Pending"
  );
};

export const normalizeDonationStatus = (
  status?: string
): DonationRequestStatus => {
  const value = (status || "").trim().toLowerCase().replace(/[\s_]+/g, "-");

  if (value === "in-progress" || value === "inprogress") return "in-progress";
  if (value === "done" || value === "completed") return "done";
  if (value === "canceled" || value === "cancelled") return "canceled";
  return "pending";
};

export type DonorInfo = {
  donorId: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
};

export type DonationRequest = {
  _id: string;
  recipientName: string;
  mobileNumber?: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  requesterId?: string;
  requesterName: string;
  requesterEmail?: string;
  status: DonationRequestStatus;
  donorInfo?: DonorInfo;
  acceptedAt?: string;
  createdAt?: string;
};

export const formatDonationDate = (date: string) => {
  if (!date) return "Not set";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
