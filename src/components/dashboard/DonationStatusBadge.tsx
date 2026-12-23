import { Badge } from "@/components/ui/badge";
import {
  getDonationStatusLabel,
  normalizeDonationStatus,
  type DonationRequestStatus,
} from "@/lib/donation";

const statusStyles: Record<
  DonationRequestStatus,
  { badge: string; dot: string }
> = {
  pending: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  "in-progress": {
    badge: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  done: {
    badge: "border-green-200 bg-green-50 text-green-700",
    dot: "bg-green-500",
  },
  canceled: {
    badge: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

const DonationStatusBadge = ({ status }: { status?: string }) => {
  const normalized = normalizeDonationStatus(status);
  const styles = statusStyles[normalized];

  return (
    <Badge variant="outline" className={styles.badge}>
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {getDonationStatusLabel(status)}
    </Badge>
  );
};

export default DonationStatusBadge;
