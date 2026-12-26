"use client";

import { useEffect } from "react";
import RouteError from "@/components/feedback/RouteError";

export default function PublicError({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Public page error:", error);
  }, [error]);

  return (
    <RouteError
      title="Something went wrong"
      description="We couldn't load this page. Please try again or return to the homepage."
      onRetry={reset}
      className="min-h-[60vh] flex-1"
    />
  );
}
