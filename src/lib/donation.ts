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
  requesterName: string;
  requesterEmail?: string;
  status: string;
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
