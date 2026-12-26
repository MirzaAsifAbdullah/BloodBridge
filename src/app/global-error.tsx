"use client";

import { useEffect } from "react";
import RouteError from "@/components/feedback/RouteError";
import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <title>Something went wrong | BloodBridge</title>
      </head>
      <body className="min-h-full">
        <RouteError
          title="Something went wrong"
          description="An unexpected error occurred. Please try again or return to the homepage."
          onRetry={reset}
          plainHomeLink
          fullScreen
        />
      </body>
    </html>
  );
}
