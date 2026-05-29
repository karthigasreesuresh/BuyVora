import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Treat native Node modules and PG driver as external server packages to bypass Turbopack compilation errors
  serverExternalPackages: ["node:sqlite", "pg"]
};

export default nextConfig;
