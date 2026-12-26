"use client";

import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type RouteErrorProps = {
  title?: string;
  description?: string;
  onRetry: () => void;
  homeHref?: string;
  homeLabel?: string;
  showHomeLink?: boolean;
  plainHomeLink?: boolean;
  fullScreen?: boolean;
  className?: string;
};

const RouteError = ({
  title = "Something went wrong",
  description = "We couldn't complete that request. Please try again in a moment.",
  onRetry,
  homeHref = "/",
  homeLabel = "Back to Home",
  showHomeLink = true,
  plainHomeLink = false,
  fullScreen = false,
  className,
}: RouteErrorProps) => {
  const homeLinkClassName = cn(
    buttonVariants({ variant: "outline" }),
    "border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
  );

  return (
    <div
      className={cn(
        "flex w-full items-center justify-center px-4 py-12",
        fullScreen &&
          "min-h-screen bg-gradient-to-br from-red-50 via-white to-red-100",
        className
      )}
    >
      <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-xl shadow-red-100/50">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          {description}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            type="button"
            onClick={onRetry}
            className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          {showHomeLink &&
            (plainHomeLink ? (
              <a href={homeHref} className={homeLinkClassName}>
                <Home className="h-4 w-4" />
                {homeLabel}
              </a>
            ) : (
              <Button
                nativeButton={false}
                variant="outline"
                render={<Link href={homeHref} />}
                className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
              >
                <Home className="h-4 w-4" />
                {homeLabel}
              </Button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default RouteError;
