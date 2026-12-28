import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tiga lampiran paling besar 8 MB, ditambah isian formulirnya.
  experimental: {
    serverActions: { bodySizeLimit: "26mb" },
    proxyClientMaxBodySize: "26mb",
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Nama lama halaman dashboard, supaya tautan yang tersimpan tetap jalan.
  redirects: async () => [
    { source: "/beranda", destination: "/dashboard", permanent: false },
  ],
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
