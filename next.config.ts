import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    // The dashboard layout is a client-side session/role guard, so it
    // intentionally does not render children during prerender. That makes the
    // default implicit instant-navigation validation report every dashboard
    // page as a dropped segment. Only validate segments that opt in explicitly.
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  async redirects() {
    return [
      {
        source: "/dashboard/my-donation-requests",
        destination: "/dashboard/donor/my-donation-requests",
        permanent: false,
      },
      {
        source: "/dashboard/all-users",
        destination: "/dashboard/admin/all-users",
        permanent: false,
      },
      {
        source: "/donation-request/:id",
        destination: "/donation-requests/:id",
        permanent: false,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
