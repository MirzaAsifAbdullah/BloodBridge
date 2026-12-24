import { Mail, Phone, UserRound } from "lucide-react";
import type { DonorInfo } from "@/lib/donation";

type DonorInfoCellProps = {
  donorInfo?: DonorInfo;
};

// Compact donor information shown inside dashboard table cells.
const DonorInfoCell = ({ donorInfo }: DonorInfoCellProps) => {
  if (!donorInfo) {
    return <span className="text-xs text-gray-400">Not assigned</span>;
  }

  return (
    <div className="min-w-0 space-y-1 text-xs">
      <p
        className="flex max-w-44 items-center gap-1.5 truncate font-medium text-gray-900"
        title={donorInfo.donorName}
      >
        <UserRound className="h-3.5 w-3.5 shrink-0 text-red-600" />
        <span className="truncate">{donorInfo.donorName || "Not set"}</span>
      </p>

      {donorInfo.donorEmail ? (
        <p
          className="flex max-w-48 items-center gap-1.5 truncate text-gray-500"
          title={donorInfo.donorEmail}
        >
          <Mail className="h-3.5 w-3.5 shrink-0 text-red-600" />
          <span className="truncate">{donorInfo.donorEmail}</span>
        </p>
      ) : null}

      {donorInfo.donorPhone ? (
        <p
          className="flex items-center gap-1.5 text-gray-500"
          title={donorInfo.donorPhone}
        >
          <Phone className="h-3.5 w-3.5 shrink-0 text-red-600" />
          <span>{donorInfo.donorPhone}</span>
        </p>
      ) : null}
    </div>
  );
};

export default DonorInfoCell;
