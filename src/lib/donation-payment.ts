export type DonationPaymentStatus =
  | "pending"
  | "success"
  | "failed"
  | "cancelled";

export type DonationPayment = {
  _id?: string;
  transactionId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: DonationPaymentStatus;
  message?: string;
  createdAt?: string;
  updatedAt?: string;
};

export const formatBdtAmount = (amount: number) =>
  `${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} BDT`;

export const formatPaymentDate = (date?: string) => {
  if (!date) return "Not available";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const paymentStatusStyles: Record<
  DonationPaymentStatus,
  { badge: string; dot: string; label: string }
> = {
  pending: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
    label: "Pending",
  },
  success: {
    badge: "border-green-200 bg-green-50 text-green-700",
    dot: "bg-green-500",
    label: "Success",
  },
  failed: {
    badge: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
    label: "Failed",
  },
  cancelled: {
    badge: "border-gray-200 bg-gray-50 text-gray-700",
    dot: "bg-gray-500",
    label: "Cancelled",
  },
};

export const normalizePaymentStatus = (
  status?: string
): DonationPaymentStatus => {
  const value = String(status || "")
    .trim()
    .toLowerCase();

  if (value === "success") return "success";
  if (value === "failed") return "failed";
  if (value === "cancelled" || value === "canceled") return "cancelled";
  return "pending";
};
