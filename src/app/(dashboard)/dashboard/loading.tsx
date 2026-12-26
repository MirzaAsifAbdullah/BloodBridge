import RouteLoading from "@/components/feedback/RouteLoading";

export default function DashboardLoading() {
  return (
    <RouteLoading
      variant="dashboard"
      cards={6}
      label="Loading dashboard"
    />
  );
}
