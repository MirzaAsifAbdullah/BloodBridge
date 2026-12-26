import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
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
        source: "/donation-request",
        destination: "/donation-requests",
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
