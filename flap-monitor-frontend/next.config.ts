import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "10.130.202.158:3000"],
    },
  },
};

export default nextConfig;
