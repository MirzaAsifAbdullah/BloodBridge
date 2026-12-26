import RouteLoading from "@/components/feedback/RouteLoading";

export default function AdminDashboardLoading() {
  return (
    <RouteLoading
      variant="dashboard"
      cards={6}
      label="Loading admin dashboard"
    />
  );
}
