import RouteLoading from "@/components/feedback/RouteLoading";

export default function VolunteerDashboardLoading() {
  return (
    <RouteLoading
      variant="dashboard"
      cards={4}
      label="Loading volunteer dashboard"
    />
  );
}
