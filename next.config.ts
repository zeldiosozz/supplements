import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: { root: process.cwd() },
  serverExternalPackages: ["@libsql/client", "libsql"],
  output: "standalone",
  trailingSlash: true,
};

export default nextConfig;
