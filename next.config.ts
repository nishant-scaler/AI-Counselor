import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Ensure dynamic server-side rendering for data-fetch pages
  },
};

export default nextConfig;
