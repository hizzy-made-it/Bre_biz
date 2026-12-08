import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["better-sqlite3"],
  // proxy.ts sees every request; without this, bodies over 10 MB are silently cut short,
  // which would break inquiry uploads (3 × 8 MB) and admin photo uploads (10 MB).
  experimental: { proxyClientMaxBodySize: "26mb" },
};
export default nextConfig;
