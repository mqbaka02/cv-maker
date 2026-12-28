import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Next 16.4's persistent Turbopack dev cache can panic on stale entries
    // after many files change (e.g. after a pull), showing "Panic in async function".
    // Start dev with a fresh cache instead.
    turbopackFileSystemCacheForDev: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  allowedDevOrigins: ['192.168.88.254'],
  // serverExternalPackages: ["@embedpdf/viewer-react"],
  webpack: (config)=> {
    config.resolve.alias.canvas= false;
    return config;
  }
};

export default nextConfig;
