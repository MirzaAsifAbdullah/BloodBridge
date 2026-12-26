import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type RouteLoadingVariant =
  | "public"
  | "detail"
  | "dashboard"
  | "auth"
  | "compact";

type RouteLoadingProps = {
  variant?: RouteLoadingVariant;
  label?: string;
  cards?: number;
  showFilters?: boolean;
  className?: string;
};

const defaultLabels: Record<RouteLoadingVariant, string> = {
  public: "Loading page",
  detail: "Loading details",
  dashboard: "Loading dashboard",
  auth: "Loading page",
  compact: "Loading",
};

const PublicLoading = ({
  cards,
  showFilters,
}: {
  cards: number;
  showFilters: boolean;
}) => (
  <>
    <div className="mb-8 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-8 shadow-lg shadow-red-200 sm:px-8">
      <div className="flex items-start gap-4">
        <Skeleton className="hidden h-12 w-12 shrink-0 rounded-full bg-white/20 sm:block" />
        <div className="w-full space-y-3">
          <Skeleton className="h-8 w-48 max-w-full bg-white/25" />
          <Skeleton className="h-4 w-80 max-w-full bg-white/20" />
        </div>
      </div>
    </div>

    {showFilters && (
      <div className="mb-8 rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
        <div className="space-y-2 border-b border-gray-100 pb-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-end">
          <Skeleton className="h-9 w-full rounded-lg sm:w-36" />
        </div>
      </div>
    )}

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: cards }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Skeleton className="h-11 w-11 shrink-0 rounded-full bg-red-50" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-40 max-w-full" />
              </div>
            </div>
            <Skeleton className="h-6 w-12 shrink-0 rounded-full bg-red-100" />
          </div>
          <div className="mt-5 space-y-3">
            <Skeleton className="h-4 w-28" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
          <Skeleton className="mt-5 h-9 w-full rounded-lg" />
        </div>
      ))}
    </div>
  </>
);

const DetailLoading = () => (
  <div className="mx-auto w-full max-w-4xl">
    <Skeleton className="mb-6 h-5 w-36" />
    <div className="overflow-hidden rounded-2xl border border-red-100 bg-white shadow-sm">
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-7 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Skeleton className="h-14 w-14 shrink-0 rounded-full bg-white/25" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-24 bg-white/20" />
              <Skeleton className="h-8 w-48 max-w-full bg-white/25" />
              <Skeleton className="h-4 w-56 max-w-full bg-white/20" />
            </div>
          </div>
          <Skeleton className="h-6 w-14 rounded-full bg-white/25" />
        </div>
      </div>
      <div className="space-y-8 p-6 sm:p-8">
        <div>
          <Skeleton className="mb-4 h-4 w-32" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <Skeleton className="mt-0.5 h-4 w-4 shrink-0 rounded-full" />
                <div className="w-full space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-32 max-w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

const DashboardLoading = ({ cards }: { cards: number }) => (
  <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        <Skeleton className="h-7 w-56 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-9 w-28 rounded-lg" />
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: cards }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-10 shrink-0 rounded-full bg-red-50" />
          </div>
          <Skeleton className="mt-4 h-7 w-24" />
          <Skeleton className="mt-2 h-3 w-40 max-w-full" />
        </div>
      ))}
    </div>

    <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-8 w-32 rounded-lg" />
      </div>
      <div className="mt-4 space-y-3">
        {[1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="flex items-center gap-4 rounded-xl border border-gray-100 p-3"
          >
            <Skeleton className="h-9 w-9 shrink-0 rounded-full bg-red-50" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-3 w-24 max-w-full" />
            </div>
            <Skeleton className="hidden h-6 w-16 rounded-full sm:block" />
            <Skeleton className="hidden h-4 w-24 sm:block" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AuthLoading = () => (
  <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-red-50 via-white to-red-100 px-4 py-10">
    <div
      aria-hidden
      className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-red-200/50 blur-3xl"
    />
    <div
      aria-hidden
      className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-red-300/40 blur-3xl"
    />
    <div className="relative w-full max-w-md rounded-2xl border border-red-100 bg-white/90 p-8 shadow-xl shadow-red-100/60 backdrop-blur-sm">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <Skeleton className="h-12 w-12 rounded-full bg-red-100" />
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-3 w-36" />
      </div>
      <Skeleton className="mx-auto h-7 w-40" />
      <Skeleton className="mx-auto mt-2 h-4 w-48" />
      <div className="mt-6 space-y-4">
        {[1, 2].map((item) => (
          <div key={item} className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ))}
        <Skeleton className="h-10 w-full rounded-lg bg-red-100" />
      </div>
      <Skeleton className="mx-auto mt-6 h-4 w-44" />
    </div>
  </div>
);

const CompactLoading = () => (
  <div className="flex min-h-[50vh] w-full flex-col items-center justify-center gap-3 px-4 py-12 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
      <Spinner className="h-6 w-6" aria-hidden="true" />
    </div>
    <p className="text-sm font-medium text-gray-600">Loading...</p>
  </div>
);

const RouteLoading = ({
  variant = "public",
  label,
  cards,
  showFilters = true,
  className,
}: RouteLoadingProps) => {
  const accessibleLabel = label || defaultLabels[variant];
  const cardCount = cards ?? 6;

  if (variant === "auth") {
    return (
      <div role="status" aria-live="polite" aria-label={accessibleLabel}>
        <span className="sr-only">{accessibleLabel}</span>
        <AuthLoading />
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={accessibleLabel}
        className={cn("w-full", className)}
      >
        <span className="sr-only">{accessibleLabel}</span>
        <CompactLoading />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={accessibleLabel}
      className={cn(
        "w-full",
        variant === "public" &&
          "mx-auto max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8",
        variant === "detail" &&
          "mx-auto max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8",
        className
      )}
    >
      <span className="sr-only">{accessibleLabel}</span>
      {variant === "public" && (
        <PublicLoading cards={cardCount} showFilters={showFilters} />
      )}
      {variant === "detail" && <DetailLoading />}
      {variant === "dashboard" && <DashboardLoading cards={cardCount} />}
    </div>
  );
};

export default RouteLoading;
