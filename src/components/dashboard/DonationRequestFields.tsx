import type { DonationRequest } from "@/lib/donation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const inputClass =
  "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus-visible:border-red-400 focus-visible:ring-2 focus-visible:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500";

export const requiredRequestFields = [
  { key: "recipientName", label: "Recipient Name" },
  { key: "mobileNumber", label: "Mobile Number" },
  { key: "recipientDistrict", label: "Recipient District" },
  { key: "recipientUpazila", label: "Recipient Upazila" },
  { key: "hospitalName", label: "Hospital Name" },
  { key: "fullAddress", label: "Full Address" },
  { key: "bloodGroup", label: "Blood Group" },
  { key: "donationDate", label: "Donation Date" },
  { key: "donationTime", label: "Donation Time" },
] as const;

type DonationRequestFieldsProps = {
  defaultValues?: Partial<DonationRequest>;
  idPrefix?: string;
};

// Shared form fields used by both Create and Edit donation request forms.
const DonationRequestFields = ({
  defaultValues = {},
  idPrefix = "",
}: DonationRequestFieldsProps) => {
  const fieldId = (name: string) => `${idPrefix}${name}`;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={fieldId("recipientName")}>Recipient Name *</Label>
          <Input
            id={fieldId("recipientName")}
            name="recipientName"
            type="text"
            placeholder="Enter recipient's full name"
            defaultValue={defaultValues.recipientName || ""}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={fieldId("mobileNumber")}>Mobile Number *</Label>
          <Input
            id={fieldId("mobileNumber")}
            name="mobileNumber"
            type="tel"
            placeholder="e.g. 01712345678"
            defaultValue={defaultValues.mobileNumber || ""}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={fieldId("bloodGroup")}>Blood Group *</Label>
          <select
            id={fieldId("bloodGroup")}
            name="bloodGroup"
            required
            defaultValue={defaultValues.bloodGroup || ""}
            className={inputClass}
          >
            <option value="" disabled>
              Select blood group
            </option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={fieldId("recipientDistrict")}>
            Recipient District *
          </Label>
          <Input
            id={fieldId("recipientDistrict")}
            name="recipientDistrict"
            type="text"
            placeholder="e.g. Dhaka"
            defaultValue={defaultValues.recipientDistrict || ""}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={fieldId("recipientUpazila")}>
            Recipient Upazila *
          </Label>
          <Input
            id={fieldId("recipientUpazila")}
            name="recipientUpazila"
            type="text"
            placeholder="e.g. Mirpur"
            defaultValue={defaultValues.recipientUpazila || ""}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={fieldId("hospitalName")}>Hospital Name *</Label>
          <Input
            id={fieldId("hospitalName")}
            name="hospitalName"
            type="text"
            placeholder="Enter hospital name"
            defaultValue={defaultValues.hospitalName || ""}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={fieldId("fullAddress")}>Full Address *</Label>
          <Input
            id={fieldId("fullAddress")}
            name="fullAddress"
            type="text"
            placeholder="Enter full address"
            defaultValue={defaultValues.fullAddress || ""}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={fieldId("donationDate")}>Donation Date *</Label>
          <Input
            id={fieldId("donationDate")}
            name="donationDate"
            type="date"
            defaultValue={defaultValues.donationDate || ""}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={fieldId("donationTime")}>Donation Time *</Label>
          <Input
            id={fieldId("donationTime")}
            name="donationTime"
            type="time"
            defaultValue={defaultValues.donationTime || ""}
            required
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={fieldId("requestMessage")}>
          Request Message (optional)
        </Label>
        <Textarea
          id={fieldId("requestMessage")}
          name="requestMessage"
          rows={3}
          placeholder="Add any extra information for donors"
          defaultValue={defaultValues.requestMessage || ""}
          className="min-h-20 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus-visible:border-red-400 focus-visible:ring-2 focus-visible:ring-red-100"
        />
      </div>
    </>
  );
};

export default DonationRequestFields;
