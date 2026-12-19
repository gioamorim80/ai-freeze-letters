import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // State snapshots are read from disk at request time; make sure they ship with the API route.
  outputFileTracingIncludes: {
    "/api/recipients": ["./src/modules/officials-directory/data/states/*.json"],
  },
};

export default nextConfig;
