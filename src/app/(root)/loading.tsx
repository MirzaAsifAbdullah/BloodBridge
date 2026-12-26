import RouteLoading from "@/components/feedback/RouteLoading";

export default function PublicLoading() {
  return (
    <RouteLoading
      variant="public"
      cards={3}
      showFilters={false}
      label="Loading page"
    />
  );
}
