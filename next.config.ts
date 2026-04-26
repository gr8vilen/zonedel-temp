import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "*.cloudshell.dev",
    "*.googleusercontent.com"
  ],
};

export default nextConfig;
