"use client";

import { useEffect } from "react";
import RouteError from "@/components/feedback/RouteError";

export default function AppError({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <RouteError
      title="Something went wrong"
      description="An unexpected error occurred while loading this page. Please try again or return to the homepage."
      onRetry={reset}
      fullScreen
    />
  );
}
