import RouteLoading from "@/components/feedback/RouteLoading";

export default function DonorDashboardLoading() {
  return (
    <RouteLoading
      variant="dashboard"
      cards={4}
      label="Loading donor dashboard"
    />
  );
}
