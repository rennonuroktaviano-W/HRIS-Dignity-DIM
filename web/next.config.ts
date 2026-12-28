import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PDF peraturan paling besar 8 MB, ditambah isian formulirnya.
  experimental: { serverActions: { bodySizeLimit: "9mb" } },
  cacheComponents: true,
  partialPrefetching: true,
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
