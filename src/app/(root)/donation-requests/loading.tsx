import RouteLoading from "@/components/feedback/RouteLoading";

export default function DonationRequestsLoading() {
  return (
    <RouteLoading
      variant="public"
      cards={6}
      label="Loading donation requests"
    />
  );
}
