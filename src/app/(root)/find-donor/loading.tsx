import RouteLoading from "@/components/feedback/RouteLoading";

export default function FindDonorLoading() {
  return (
    <RouteLoading
      variant="public"
      cards={6}
      label="Loading donor search"
    />
  );
}
