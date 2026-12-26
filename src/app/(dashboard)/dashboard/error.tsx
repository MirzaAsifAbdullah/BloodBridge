"use client";

import { useEffect } from "react";
import RouteError from "@/components/feedback/RouteError";

export default function DashboardError({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <RouteError
      title="Something went wrong"
      description="We couldn't load this dashboard section. Please try again or return to the homepage."
      onRetry={reset}
      className="min-h-[60vh]"
    />
  );
}
